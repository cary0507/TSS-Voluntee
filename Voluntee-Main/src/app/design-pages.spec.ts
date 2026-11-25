import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { PreviewStore } from './shared/preview-store';
import { JobOption } from './job-option/job-option';
import { JobInfo } from './job-info/job-info';
import { SignUp } from './sign-up/sign-up';
import { Profile } from './profile/profile';
import { VolunteerOpportunity } from './volunteer-opportunity/volunteer-opportunity';

describe('Connected design pages', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('loads the club keyword into job search and combines category filters', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/jobs?q=Eco%20Club', JobOption);
    expect(page.filtered().length).toBe(2);
    page.category.set('Education');
    expect(page.filtered()).toEqual([]);
    page.reset();
    expect(page.filtered().length).toBe(6);
    page.sort.set('rating');
    expect(page.filtered()[0].id).toBe('cleanup');
  });

  it('updates job details when navigating between job IDs', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/jobs/eco', JobInfo);
    expect(first.job()?.id).toBe('eco');
    const second = await harness.navigateByUrl('/jobs/tutor', JobInfo);
    expect(second.job()?.id).toBe('tutor');
    const missing = await harness.navigateByUrl('/jobs/missing', JobInfo);
    expect(missing.job()).toBeUndefined();
    expect(harness.routeNativeElement?.textContent).toContain('Opportunity not found');
  });

  it('requires a feedback rating and shares saved preview feedback with the catalogue', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/jobs/eco', JobInfo);
    page.save('eco','My feedback');
    const store=TestBed.inject(PreviewStore);
    expect(store.feedback()['eco']).toBeUndefined();
    page.rating.set(4);
    page.save('eco','My feedback');
    expect(store.feedback()['eco']).toEqual({rating:4,comment:'My feedback'});
    await harness.navigateByUrl('/catalogue');
    expect(harness.routeNativeElement?.textContent).toContain('My feedback');
  });

  it('validates password confirmation without creating an account', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/signup', SignUp);
    page.submit('user','password1','password2','Preview Name','user@example.com');
    expect(page.error()).toContain('must match');
    expect(TestBed.inject(PreviewStore).profile().name).toBe('Guest');
    page.submit('user','password1','password1','Preview Name','user@example.com');
    expect(TestBed.inject(PreviewStore).profile().name).toBe('Preview Name');
  });

  it('rejects unsafe profile links and keeps normal/developer profiles in sync', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/profile', Profile);
    page.save('Name','Description','javascript:alert(1)');
    expect(page.message()).toContain('http');
    expect(TestBed.inject(PreviewStore).profile().link).toBe('');
    page.save('Name','Description','https://example.com');
    await harness.navigateByUrl('/profile/developer');
    expect(harness.routeNativeElement?.textContent).toContain('Name');
    expect(harness.routeNativeElement?.textContent).toContain('0 / 100 hours');
  });

  it('paginates clubs with bounded next/previous controls', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/clubs', VolunteerOpportunity);
    expect(page.visibleClubs().length).toBe(4);
    const next = Array.from(harness.routeNativeElement!.querySelectorAll('button')).find(button=>button.textContent?.trim()==='Next');
    next!.click();
    harness.detectChanges();
    expect(page.visibleClubs().length).toBe(1);
    expect(page.next(page.page())).toBe(1);
    expect(page.previous(0)).toBe(0);
  });
});
