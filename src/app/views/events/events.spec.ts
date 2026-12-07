import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of, throwError } from 'rxjs';
import { CDatePicker } from '../../core/components/date-picker/date-picker';
import { IPagedResponse } from '../../core/interfaces/common/paged-response';
import { IEventQuery } from '../../core/interfaces/event/event-query';
import { IEventSummary } from '../../core/interfaces/event/event-summary';
import { CEventFacade } from '../../core/services/event-facade';
import { CEvents } from './events';

const VSampleEvents: IEventSummary[] = [
  {
    id: 'event-1',
    name: 'Taylor Swift: The Eras Tour',
    category: 'Concert',
    startsAt: '2027-03-22T20:00:00Z',
    endsAt: null,
    status: 'published',
    organizerId: 'org-1',
    venue: {
      id: 'venue-1',
      name: 'Royal Albert Hall',
      city: 'London',
      state: 'LDN',
      country: 'UK',
    },
    flyerUrl: 'https://example.com/taylor.jpg',
  },
  {
    id: 'event-2',
    name: 'Hamlet',
    category: 'Theater',
    startsAt: '2027-03-25T19:30:00Z',
    endsAt: null,
    status: 'published',
    organizerId: 'org-1',
    venue: {
      id: 'venue-2',
      name: 'Globe Theatre',
      city: 'London',
      state: 'LDN',
      country: 'UK',
    },
    flyerUrl: 'https://example.com/hamlet.jpg',
  },
];

describe('CEvents', () => {
  async function FSetup(
    VOptions: {
      url?: string;
      listFn?: (VQuery?: IEventQuery) => Observable<IPagedResponse<IEventSummary>>;
    } = {},
  ) {
    const VCalls: IEventQuery[] = [];
    const VListFn =
      VOptions.listFn ??
      ((VQuery?: IEventQuery) => {
        if (VQuery) {
          VCalls.push(VQuery);
        }
        return of({
          items: VSampleEvents,
          page: VQuery?.page ?? 1,
          pageSize: VQuery?.pageSize ?? 12,
          total: 24,
        });
      });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: CEvents },
          { path: 'events/:id', component: CEvents },
        ]),
        { provide: CEventFacade, useValue: { MList: VListFn } },
      ],
    });

    const VHarness = await RouterTestingHarness.create(VOptions.url ?? '/');
    await VHarness.fixture.whenStable();
    const VElement = VHarness.routeNativeElement as HTMLElement;
    const VRouter = TestBed.inject(Router);
    const FChip = (VLabel: string) =>
      Array.from(VElement.querySelectorAll('[aria-label="Filter by category"] button')).find(
        (VButton) => VButton.textContent?.trim() === VLabel,
      ) as HTMLButtonElement;

    return { VHarness, VElement, VRouter, VCalls, FChip };
  }

  it('loads featured and upcoming events from the API without sort or price', async () => {
    const { VElement, VCalls } = await FSetup();

    expect(VCalls.some((VCall) => VCall.pageSize === 3)).toBe(true);
    expect(VCalls.some((VCall) => VCall.page === 1 && VCall.pageSize === 12)).toBe(true);
    expect(VElement.querySelectorAll('app-featured-banner swiper-slide').length).toBe(2);
    expect(VElement.querySelectorAll('app-event-card').length).toBe(2);
    expect(VElement.querySelector('app-select')).toBeNull();
    expect(VElement.textContent).not.toContain('From R$');
    expect(VElement.textContent).toContain('24 events found');
    expect(VElement.querySelector('app-pagination')).not.toBeNull();
  });

  it('filters by category, updates the URL and resets page to 1', async () => {
    const { VHarness, VRouter, VCalls, FChip } = await FSetup({ url: '/?page=2' });

    FChip('Theater').click();
    await VHarness.fixture.whenStable();

    expect(VRouter.url).toBe('/?category=Theater');
    expect(FChip('Theater').getAttribute('aria-pressed')).toBe('true');
    expect(VCalls.at(-1)).toMatchObject({ category: 'Theater', page: 1, pageSize: 12 });
  });

  it('submits search, city and date filters to the API and URL', async () => {
    const { VHarness, VElement, VRouter, VCalls } = await FSetup();
    const [VSearch, VCity] = Array.from(
      VElement.querySelectorAll<HTMLInputElement>('app-search-bar input'),
    );
    const VDatePicker = VHarness.fixture.debugElement.query(By.directive(CDatePicker))
      .componentInstance as CDatePicker;

    VSearch.value = 'Coldplay';
    VSearch.dispatchEvent(new Event('input'));
    VCity.value = 'London';
    VCity.dispatchEvent(new Event('input'));
    VDatePicker.VValue.set('2027-03-16');
    await VHarness.fixture.whenStable();
    (VElement.querySelector('app-search-bar form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await VHarness.fixture.whenStable();

    expect(VRouter.url).toBe('/?search=Coldplay&city=London&date=2027-03-16');
    const VLastCall = VCalls.at(-1)!;
    expect(VLastCall.search).toBe('Coldplay');
    expect(VLastCall.city).toBe('London');
    expect(VLastCall.from).toBeTruthy();
    expect(VLastCall.to).toBeTruthy();
    expect(VLastCall.page).toBe(1);
  });

  it('paginates through the API and syncs page in the URL', async () => {
    const { VHarness, VElement, VRouter, VCalls } = await FSetup();
    const VPage2 = VElement.querySelector('app-pagination [aria-label="Page 2"]') as HTMLButtonElement;

    VPage2.click();
    await VHarness.fixture.whenStable();

    expect(VRouter.url).toBe('/?page=2');
    expect(VCalls.at(-1)).toMatchObject({ page: 2, pageSize: 12 });
  });

  it('navigates to /events/:id when an event card is opened', async () => {
    const { VHarness, VElement, VRouter } = await FSetup();
    const VFirstCard = VElement.querySelector('app-event-card article') as HTMLElement;

    VFirstCard.click();
    await VHarness.fixture.whenStable();

    expect(VRouter.url).toBe('/events/event-1');
  });

  it('shows empty state with Clear filters when filters return no events', async () => {
    const { VHarness, VElement, VRouter } = await FSetup({
      url: '/?search=Unknown',
      listFn: (VQuery?: IEventQuery) =>
        of({
          items: VQuery?.pageSize === 3 ? VSampleEvents : [],
          page: 1,
          pageSize: VQuery?.pageSize ?? 12,
          total: VQuery?.pageSize === 3 ? 2 : 0,
        }),
    });

    expect(VElement.textContent).toContain('No events match your filters.');
    const VClearButton = Array.from(VElement.querySelectorAll('button')).find(
      (VButton) => VButton.textContent?.trim() === 'Clear filters',
    ) as HTMLButtonElement;
    VClearButton.click();
    await VHarness.fixture.whenStable();

    expect(VRouter.url).toBe('/');
  });

  it('shows an error banner with retry when the listing request fails', async () => {
    const { VElement } = await FSetup({
      listFn: (VQuery?: IEventQuery) =>
        VQuery?.pageSize === 3
          ? of({ items: [], page: 1, pageSize: 3, total: 0 })
          : throwError(() => ({ status: 500, code: null, message: 'Server unavailable.' })),
    });

    const VAlert = VElement.querySelector('[role="alert"]');
    expect(VAlert).not.toBeNull();
    expect(VAlert?.textContent).toContain('Server unavailable.');
  });

  it('clamps an out-of-range page query parameter back to the last valid page', async () => {
    const { VRouter } = await FSetup({
      url: '/?page=99',
      listFn: (VQuery?: IEventQuery) =>
        of({
          items: VQuery?.page && VQuery.page > 2 ? [] : VSampleEvents,
          page: VQuery?.page ?? 1,
          pageSize: VQuery?.pageSize ?? 12,
          total: 24,
        }),
    });

    expect(VRouter.url).toBe('/?page=2');
  });
});
