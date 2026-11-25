import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { jobs } from '../shared/preview-store';
@Component({ selector: 'app-job-option', imports: [RouterLink, PageNav], templateUrl: './job-option.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class JobOption {
    private readonly route = inject(ActivatedRoute);
    readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
    readonly category = signal('');
    readonly sort = signal('name');
    readonly filtered = computed(() => { const q = this.query().toLowerCase().trim(); return jobs.filter(j => (!this.category() || j.category === this.category()) && [j.title, j.organization, j.description, j.location].join(' ').toLowerCase().includes(q)).sort((a, b) => this.sort() === 'rating' ? b.rating - a.rating : this.sort() === 'hours' ? b.hours - a.hours : a.title.localeCompare(b.title)); });
    reset(): void { this.query.set(''); this.category.set(''); this.sort.set('name'); }
}
