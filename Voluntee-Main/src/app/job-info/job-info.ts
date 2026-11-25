import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { PreviewStore, jobs } from '../shared/preview-store';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
@Component({ selector: 'app-job-info', imports: [RouterLink, PageNav], templateUrl: './job-info.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class JobInfo {
    private readonly route = inject(ActivatedRoute);
    readonly store = inject(PreviewStore);
    readonly id = toSignal(this.route.paramMap.pipe(map(params => params.get('id'))));
    readonly job = computed(() => jobs.find(j => j.id === this.id()));
    readonly rating = signal(0);
    readonly message = signal('');
    toggleSaved(id: string): void { this.store.savedJobs.update(saved => saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id]); }
    save(id: string, comment: string): void { if (!this.rating()) {
        this.message.set('Choose a rating before saving.');
        return;
    } this.store.saveFeedback(id, this.rating(), comment); this.message.set('Preview feedback saved for this visit. It has not been published.'); }
}
