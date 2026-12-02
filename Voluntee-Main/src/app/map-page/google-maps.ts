import { Injectable, signal } from '@angular/core';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';

type MapsStatus = 'idle' | 'loading' | 'ready' | 'unconfigured' | 'unavailable';

@Injectable({ providedIn: 'root' })
export class GoogleMaps {
  readonly status = signal<MapsStatus>('idle');
  mapId = 'DEMO_MAP_ID';

  async load(): Promise<void> {
    if (this.status() !== 'idle') return;
    this.status.set('loading');
    try {
      const response = await fetch(new URL('maps-config.json', document.baseURI), { cache: 'no-store' });
      if (!response.ok) throw new Error('Map configuration is unavailable');
      const config = await response.json();
      if (!config.apiKey?.trim()) {
        this.status.set('unconfigured');
        return;
      }

      this.mapId = config.mapId?.trim() || 'DEMO_MAP_ID';
      const mapsWindow = window as Window & { gm_authFailure?: () => void };
      mapsWindow.gm_authFailure = () => this.status.set('unavailable');
      setOptions({ key: config.apiKey.trim(), v: 'weekly' });
      await Promise.all([importLibrary('maps'), importLibrary('marker')]);
      if (this.status() === 'loading') this.status.set('ready');
    } catch {
      this.status.set('unavailable');
    }
  }
}
