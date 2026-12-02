import { ChangeDetectionStrategy, Component, ElementRef, OnInit, PLATFORM_ID, computed, inject, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { PreviewStore } from '../shared/preview-store';

interface Opportunity { id: string; title: string; organization: string; location: string; description: string; }

@Component({
  selector: 'app-homepage',
  imports: [RouterLink, PageNav],
  templateUrl: './homepage.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Homepage implements OnInit {
  readonly store = inject(PreviewStore);
  private readonly platform = inject(PLATFORM_ID);
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('jobDialog');

  readonly query = signal('');
  readonly searchHistory = signal<string[]>([]);
  readonly storageMessage = signal('');
  readonly selectedJob = signal<Opportunity | null>(null);
  readonly opportunities: readonly Opportunity[] = [
    { id: 'eco', title: 'Community garden helper', organization: 'Eco Club', location: 'School garden', description: 'Help prepare garden beds, plant seedlings, and keep shared green spaces welcoming.' },
    { id: 'tutor', title: 'Peer study buddy', organization: 'Peer Tutoring', location: 'School library', description: 'Support fellow students with study skills and homework in a friendly, supervised setting.' },
    { id: 'events', title: 'School event volunteer', organization: 'Student Activities', location: 'School community space', description: 'Help the school community with event setup, welcoming guests, and cleanup.' },
  ];
  readonly results = computed(() => {
    const term = this.query().trim().toLocaleLowerCase();
    return this.opportunities.filter(job => `${job.title} ${job.organization} ${job.location}`.toLocaleLowerCase().includes(term));
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platform)) return;
    try {
      const stored: unknown = JSON.parse(localStorage.getItem('voluntee.searchHistory') ?? '[]');
      if (Array.isArray(stored)) this.searchHistory.set([...new Set(stored.filter((term): term is string => typeof term === 'string' && !!term.trim()).map(term => term.trim().slice(0, 100)))].slice(0, 8));
    } catch { this.storageMessage.set('Search history is unavailable in this browser. You can still search.'); }
  }

  search(term: string): void {
    const value = term.trim().slice(0, 100);
    this.query.set(value);
    if (!value) return;
    this.searchHistory.update(history => [value, ...history.filter(item => item.toLocaleLowerCase() !== value.toLocaleLowerCase())].slice(0, 8));
    try { localStorage.setItem('voluntee.searchHistory', JSON.stringify(this.searchHistory())); }
    catch { this.storageMessage.set('Your search works, but history could not be saved on this device.'); }
  }

  clearHistory(): void {
    this.searchHistory.set([]);
    try { localStorage.removeItem('voluntee.searchHistory'); this.storageMessage.set(''); }
    catch { this.storageMessage.set('History was cleared for this visit. Browser storage could not be updated.'); }
  }

  openJob(job: Opportunity): void {
    this.selectedJob.set(job);
    this.dialog()?.nativeElement.showModal();
  }

  closeJob(): void {
    this.dialog()?.nativeElement.close();
    this.selectedJob.set(null);
  }

}
