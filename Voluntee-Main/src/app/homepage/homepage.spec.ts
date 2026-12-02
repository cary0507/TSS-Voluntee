import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Homepage } from './homepage';

describe('Homepage', () => {
  let component: Homepage;
  let fixture: ComponentFixture<Homepage>;
  let store: Record<string, string>;

  beforeEach(async () => {
    store = {};
    spyOn(Storage.prototype, 'getItem').and.callFake(key => store[key] ?? null);
    spyOn(Storage.prototype, 'setItem').and.callFake((key, value) => { store[key] = value; });
    spyOn(Storage.prototype, 'removeItem').and.callFake(key => { delete store[key]; });
    await TestBed.configureTestingModule({ providers: [provideRouter([])], imports: [Homepage] }).compileComponents();
    fixture = TestBed.createComponent(Homepage);
    component = fixture.componentInstance;
  });

  it('renders the reference sections without inventing account history', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.job-card').length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('No work history to show yet');
  });

  it('searches title, organization and location without case sensitivity', () => {
    component.search('  ECO CLUB ');
    expect(component.results().map(job => job.id)).toEqual(['eco']);
    component.search('library');
    expect(component.results().map(job => job.id)).toEqual(['tutor']);
    component.search('nonexistent');
    expect(component.results()).toEqual([]);
    component.search('');
    expect(component.results().length).toBe(3);
  });

  it('keeps recent searches unique, bounded and persisted', () => {
    for(let i=0;i<10;i++) component.search(`search ${i}`);
    component.search('SEARCH 9');
    expect(component.searchHistory().length).toBe(8);
    expect(component.searchHistory()[0]).toBe('SEARCH 9');
    expect(JSON.parse(store['voluntee.searchHistory'])).toEqual(component.searchHistory());
    component.clearHistory();
    expect(component.searchHistory()).toEqual([]);
    expect(store['voluntee.searchHistory']).toBeUndefined();
  });

  it('validates stored search history and ignores invalid entries', () => {
    store['voluntee.searchHistory'] = JSON.stringify(['garden', null, 7, '', 'garden']);
    fixture.detectChanges();
    expect(component.searchHistory()).toEqual(['garden']);
  });

  it('continues searching when storage fails', () => {
    (Storage.prototype.setItem as jasmine.Spy).and.throwError('Storage denied');
    component.search('garden');
    expect(component.results().length).toBe(1);
    expect(component.storageMessage()).toContain('could not be saved');
  });

  it('recovers from malformed stored history', () => {
    store['voluntee.searchHistory'] = 'not JSON';
    fixture.detectChanges();
    expect(component.searchHistory()).toEqual([]);
    expect(component.storageMessage()).toContain('unavailable');
  });

  it('opens and closes opportunity details using the native dialog', () => {
    fixture.detectChanges();
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    const show = spyOn(dialog, 'showModal');
    const close = spyOn(dialog, 'close');
    component.openJob(component.opportunities[0]);
    fixture.detectChanges();
    expect(show).toHaveBeenCalled();
    expect(dialog.textContent).toContain(component.opportunities[0].title);
    component.closeJob();
    expect(close).toHaveBeenCalled();
    expect(component.selectedJob()).toBeNull();
  });
});
