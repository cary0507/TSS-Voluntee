import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { PreviewStore, jobs } from '../shared/preview-store';
@Component({ selector: 'app-catalogue', imports: [RouterLink, PageNav], templateUrl: './catalogue.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class Catalogue {
    readonly store = inject(PreviewStore);
    readonly examples = jobs.slice(0, 3);
    readonly reviews = [{ name: 'Sample volunteer A', rating: 5, comment: 'The team made everyone feel welcome. The tasks were clearly explained, and there was time to ask questions before we started. This fictional review shows how a full comment will appear.' }, { name: 'Sample volunteer B', rating: 4, comment: 'A helpful way to contribute to the community. I enjoyed working with other students and learning new skills. This is a sample review, not feedback from a real volunteer.' }];
    readonly selected = signal<(typeof this.reviews)[number] | null>(null);
    readonly message = signal('');
}
