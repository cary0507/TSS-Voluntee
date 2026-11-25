import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { clubs } from '../shared/preview-store';
@Component({ selector: 'app-volunteer-opportunity', imports: [RouterLink, PageNav], templateUrl: './volunteer-opportunity.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class VolunteerOpportunity {
    readonly page = signal(0);
    readonly allClubs = [...clubs, { name: 'Student Activities', color: '#a3c9ec', items: ['Event welcome team'], term: 'Student Activities' }];
    readonly pageCount = Math.ceil(this.allClubs.length / 4);
    readonly visibleClubs = computed(() => this.allClubs.slice(this.page() * 4, this.page() * 4 + 4));
    previous(value: number): number { return Math.max(0, value - 1); }
    next(value: number): number { return Math.min(this.pageCount - 1, value + 1); }
}
