import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, effect, ElementRef,
  inject, InjectionToken, linkedSignal, Renderer2, signal, viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Map as StreetMap, Marker } from 'mapbox-gl/esm';
import { PageNav } from '../shared/page-nav';
import { Job, jobs } from '../shared/preview-store';

// Keep Mapbox's ES modules beside their WebGL worker, including on subpath deployments.
const loadMapbox = (): Promise<typeof import('mapbox-gl/esm')> => {
  const url = new URL('assets/mapbox/mapbox-gl.js', document.baseURI).href;
  return import(/* @vite-ignore */ url);
};
export const MAPBOX_LOADER = new InjectionToken('Mapbox GL JS loader', { factory: () => loadMapbox });
type MapStatus = 'loading' | 'ready' | 'unconfigured' | 'unavailable';
type MapInstance = { map: StreetMap; Marker: typeof Marker };

function coordinates(job: Job): [number, number] {
  return [job.previewPosition.lng, job.previewPosition.lat];
}

@Component({
  selector: 'app-map-page',
  imports: [RouterLink, PageNav],
  templateUrl: './map-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapPage {
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('mapHost');
  private readonly renderer = inject(Renderer2);
  private readonly loadSdk = inject(MAPBOX_LOADER);
  private readonly request = new AbortController();
  private readonly markers = new Map<string, Marker>();
  private readonly instance = signal<MapInstance | undefined>(undefined);

  readonly status = signal<MapStatus>('loading');
  readonly selected = linkedSignal(() => this.params().get('job') ?? jobs[0].id);
  readonly query = signal('');
  readonly filtered = computed(() => {
    const term = this.query().trim().toLowerCase();
    return jobs.filter(job => (job.title + ' ' + job.organization).toLowerCase().includes(term));
  });
  readonly current = computed<Job | undefined>(() =>
    this.filtered().find(job => job.id === this.selected()) ?? this.filtered()[0]
  );

  constructor() {
    afterNextRender(() => { void this.openMap(); });
    effect(() => {
      const instance = this.instance();
      if (instance) this.updatePins(instance, this.filtered(), this.current()?.id);
    });
    effect(() => {
      const map = this.instance()?.map;
      const job = this.current();
      if (map && job) map.setCenter(coordinates(job));
    });
    inject(DestroyRef).onDestroy(() => {
      this.request.abort();
      this.removeMap();
    });
  }

  private async openMap(): Promise<void> {
    try {
      const response = await fetch(new URL('maps-config.json', document.baseURI), {
        cache: 'no-store', signal: this.request.signal,
      });
      if (!response.ok) throw new Error('Map configuration is unavailable');
      const { publicToken } = await response.json();
      if (this.request.signal.aborted) return;
      if (typeof publicToken !== 'string' || !publicToken.startsWith('pk.')) {
        this.status.set('unconfigured');
        return;
      }

      const sdk = await this.loadSdk();
      if (this.request.signal.aborted) return;
      const map = new sdk.Map({
        container: this.host().nativeElement,
        accessToken: publicToken,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: coordinates(this.current() ?? jobs[0]),
        zoom: 13.5,
      });
      this.instance.set({ map, Marker: sdk.Marker });
      map.once('load', () => this.status.set('ready'));
      map.on('error', event => {
        // Tile errors can be transient. A rejected token or failed initial style prevents display.
        const status = (event.error as Error & { status?: number }).status;
        const initialStyleError = this.status() === 'loading' && !('sourceId' in event || 'tile' in event);
        if (status === 401 || status === 403 || initialStyleError) {
          this.status.set('unavailable');
          this.removeMap();
        }
      });
      map.addControl(new sdk.NavigationControl({ showCompass: false }), 'top-right');
    } catch {
      if (!this.request.signal.aborted) {
        this.status.set('unavailable');
        this.removeMap();
      }
    }
  }

  private updatePins(instance: MapInstance, visible: Job[], selected?: string): void {
    const ids = new Set(visible.map(job => job.id));
    for (const [id, marker] of this.markers) {
      if (!ids.has(id)) {
        marker.remove();
        this.markers.delete(id);
      }
    }
    for (const job of visible) {
      let marker = this.markers.get(job.id);
      if (!marker) {
        const button: HTMLButtonElement = this.renderer.createElement('button');
        button.type = 'button';
        button.className = 'pin';
        button.textContent = '★';
        button.title = job.title + ' (sample location)';
        button.setAttribute('aria-label', button.title);
        button.setAttribute('role', 'button');
        button.addEventListener('click', () => this.selected.set(job.id));
        marker = new instance.Marker({ element: button }).setLngLat(coordinates(job)).addTo(instance.map);
        this.markers.set(job.id, marker);
      }
      marker.getElement().setAttribute('aria-pressed', String(job.id === selected));
    }
  }

  private removeMap(): void {
    for (const marker of this.markers.values()) marker.remove();
    this.markers.clear();
    const map = this.instance()?.map;
    this.instance.set(undefined);
    map?.remove();
  }
}
