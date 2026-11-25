import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PreviewStore } from './preview-store';
@Component({ selector: 'app-page-nav', imports: [RouterLink], templateUrl: './page-nav.html' })
export class PageNav {
    readonly open = signal(false);
    readonly store = inject(PreviewStore);
}
