import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { jobs } from '../shared/preview-store';
@Component({ selector: 'app-map-page', imports: [RouterLink, PageNav], templateUrl: './map-page.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class MapPage {
    private readonly route = inject(ActivatedRoute);
    readonly query = signal('');
    readonly selected = signal(this.route.snapshot.queryParamMap.get('job') ?? 'eco');
    readonly positions = [[22, 65], [65, 25], [75, 65], [38, 40], [52, 75], [15, 25]];
    readonly filtered = computed(() => jobs.filter(j => [j.title, j.organization].join(' ').toLowerCase().includes(this.query().toLowerCase())));
    readonly current = computed<(typeof jobs)[number] | undefined>(() => this.filtered().find(j => j.id === this.selected()) ?? this.filtered()[0]);
}
