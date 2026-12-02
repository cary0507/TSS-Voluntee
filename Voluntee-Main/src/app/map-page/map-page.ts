import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA,
  inject, linkedSignal, signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { Job, jobs } from '../shared/preview-store';
import { GoogleMaps } from './google-maps';

@Component({
  selector: 'app-map-page',
  imports: [RouterLink, PageNav],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './map-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapPage {
  readonly maps = inject(GoogleMaps);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
  readonly selected = linkedSignal(() => this.params().get('job') ?? jobs[0].id);
  readonly query = signal('');
  readonly filtered = computed(() => {
    const term = this.query().trim().toLowerCase();
    return jobs.filter(job => (job.title + ' ' + job.organization).toLowerCase().includes(term));
  });
  readonly current = computed<Job | undefined>(() =>
    this.filtered().find(job => job.id === this.selected()) ?? this.filtered()[0]
  );
  readonly center = computed(() => this.current()?.previewPosition ?? jobs[0].previewPosition);

  constructor() {
    afterNextRender(() => { void this.maps.load(); });
  }
}
