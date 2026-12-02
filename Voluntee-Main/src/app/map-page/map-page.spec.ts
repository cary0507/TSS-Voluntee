/// <reference types="google.maps" />
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { jobs } from '../shared/preview-store';
import { GoogleMaps } from './google-maps';
import { MapPage } from './map-page';

describe('MapPage', () => {
  let maps: GoogleMaps;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'map', component: MapPage }])] });
    maps = TestBed.inject(GoogleMaps);
    harness = await RouterTestingHarness.create();
  });

  it('keeps search, markers and job details in sync when the selection changes', async () => {
    spyOn(maps, 'load').and.resolveTo();
    maps.status.set('ready');
    await harness.navigateByUrl('/map?job=tutor', MapPage);
    const page = harness.routeNativeElement!;
    const markers = () => Array.from(page.querySelectorAll<google.maps.marker.AdvancedMarkerElement>('gmp-advanced-marker'));
    const map = page.querySelector<google.maps.MapElement>('gmp-map')!;
    expect(markers().length).toBe(jobs.length);
    expect(page.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/tutor');

    const cleanup = jobs.find(job => job.id === 'cleanup')!;
    const pin = markers().find(marker => marker.title.startsWith(cleanup.title))!;
    pin.dispatchEvent(new Event('gmp-click'));
    harness.detectChanges();
    expect(map.center).toEqual(cleanup.previewPosition);
    expect(page.querySelector('.map-detail h2')?.textContent).toBe(cleanup.title);

    const search = page.querySelector('input')!;
    search.value = 'eco club';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(markers().length).toBe(2);
    expect(markers()[1]).toBe(pin);
    expect(pin.position).toEqual(cleanup.previewPosition);
    page.querySelector<HTMLButtonElement>('.map-row')!.click();
    harness.detectChanges();
    expect(map.center).toEqual(jobs[0].previewPosition);
    expect(page.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/eco');

    search.value = 'no such opportunity';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(markers()).toEqual([]);
    expect(page.querySelector('.map-detail')).toBeNull();
    expect(page.textContent).toContain('No matching sample opportunities');
  });

  it('keeps the opportunity list usable without a configured key', async () => {
    const request = spyOn(window, 'fetch').and.resolveTo(Response.json({ apiKey: '' }));
    const load = spyOn(maps, 'load').and.callThrough();
    await harness.navigateByUrl('/map?job=tac', MapPage);
    await load.calls.mostRecent().returnValue;
    harness.detectChanges();
    expect(request).toHaveBeenCalledTimes(1);
    expect(maps.status()).toBe('unconfigured');
    expect(harness.routeNativeElement?.querySelector('gmp-map')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/tac');
    await harness.navigateByUrl('/map?job=hand', MapPage);
    expect(harness.routeNativeElement?.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/hand');
  });

  it('offers the list and a Google Maps link if configuration cannot be fetched', async () => {
    spyOn(window, 'fetch').and.rejectWith(new Error('offline'));
    const load = spyOn(maps, 'load').and.callThrough();
    await harness.navigateByUrl('/map', MapPage);
    await load.calls.mostRecent().returnValue;
    harness.detectChanges();
    expect(maps.status()).toBe('unavailable');
    expect(harness.routeNativeElement?.querySelector('.map-status a')).toBeTruthy();
    expect(harness.routeNativeElement?.querySelectorAll('.map-row').length).toBe(jobs.length);
  });
});
