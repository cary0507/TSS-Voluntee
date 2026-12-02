import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { jobs } from '../shared/preview-store';
import { MAPBOX_LOADER, MapPage } from './map-page';

describe('MapPage', () => {
  let harness: RouterTestingHarness;
  let fetchConfig: jasmine.Spy<typeof fetch>;
  let loadSdk: jasmine.Spy;
  let center: jasmine.Spy;
  let removeMap: jasmine.Spy;
  let mapError: (event: { error: Error }) => void;
  let mapLoaded: Promise<void>;

  const config = (publicToken: string) => ({
    ok: true, json: async () => ({ publicToken }),
  }) as Response;

  beforeEach(async () => {
    center = jasmine.createSpy('setCenter');
    removeMap = jasmine.createSpy('remove');
    let finishLoading!: () => void;
    mapLoaded = new Promise<void>(resolve => { finishLoading = resolve; });
    class FakeMap {
      constructor(readonly options: { container: HTMLElement }) {}
      setCenter = center;
      remove = removeMap;
      addControl() {}
      once(_event: string, listener: () => void) {
        queueMicrotask(() => { listener(); finishLoading(); });
      }
      on(_event: string, listener: typeof mapError) { mapError = listener; }
    }
    class FakeMarker {
      constructor(readonly options: { element: HTMLElement }) {}
      setLngLat(point: number[]) { this.options.element.dataset['point'] = point.join(','); return this; }
      addTo(map: FakeMap) { map.options.container.append(this.options.element); return this; }
      getElement() { return this.options.element; }
      remove() { this.options.element.remove(); }
    }
    loadSdk = jasmine.createSpy('loadSdk').and.resolveTo({
      Map: FakeMap, Marker: FakeMarker, NavigationControl: class {},
    });
    fetchConfig = spyOn(window, 'fetch').and.resolveTo(config('pk.test'));
    TestBed.configureTestingModule({ providers: [
      provideRouter([{ path: 'map', component: MapPage }]),
      { provide: MAPBOX_LOADER, useValue: loadSdk },
    ] });
    harness = await RouterTestingHarness.create();
  });

  it('synchronizes search, selectable pins, map center and job details', async () => {
    await harness.navigateByUrl('/map?job=tutor', MapPage);
    await mapLoaded;
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const pins = () => Array.from(page.querySelectorAll<HTMLButtonElement>('.pin'));
    expect(pins().length).toBe(jobs.length);
    expect(page.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/tutor');

    const cleanup = jobs.find(job => job.id === 'cleanup')!;
    const point = [cleanup.previewPosition.lng, cleanup.previewPosition.lat];
    const pin = pins().find(button => button.title.startsWith(cleanup.title))!;
    expect(pin.dataset['point']).toBe(point.join(','));
    pin.click();
    harness.detectChanges();
    expect(center).toHaveBeenCalledWith(point);
    expect(pin.getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/cleanup');

    const search = page.querySelector('input')!;
    search.value = 'Eco Club';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(pins().length).toBe(2);
    expect(pins()[1]).toBe(pin);
    page.querySelector<HTMLButtonElement>('.map-row')!.click();
    harness.detectChanges();
    expect(center).toHaveBeenCalledWith([jobs[0].previewPosition.lng, jobs[0].previewPosition.lat]);
    expect(page.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/eco');
    search.value = 'no matching jobs';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(pins()).toEqual([]);
    expect(page.querySelector('.map-detail')).toBeNull();
    harness.fixture.destroy();
    expect(removeMap).toHaveBeenCalledTimes(1);
  });

  it('keeps the list and deep links available when no public token is configured', async () => {
    fetchConfig.and.resolveTo(config(''));
    const map = await harness.navigateByUrl('/map?job=tac', MapPage);
    await harness.fixture.whenStable();
    expect(map.status()).toBe('unconfigured');
    expect(loadSdk).not.toHaveBeenCalled();
    expect(harness.routeNativeElement?.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/tac');
    await harness.navigateByUrl('/map?job=hand', MapPage);
    expect(harness.routeNativeElement?.querySelector('.primary')?.getAttribute('href')).toBe('/jobs/hand');
  });

  it('keeps the list usable when Mapbox rejects the public token', async () => {
    const map = await harness.navigateByUrl('/map', MapPage);
    await mapLoaded;
    mapError({ error: Object.assign(new Error('Forbidden'), { status: 403 }) });
    harness.detectChanges();
    expect(map.status()).toBe('unavailable');
    expect(removeMap).toHaveBeenCalledTimes(1);
    expect(harness.routeNativeElement?.querySelectorAll('.map-row').length).toBe(jobs.length);
    expect(harness.routeNativeElement?.textContent).toContain('Mapbox couldn’t load');
  });
});
