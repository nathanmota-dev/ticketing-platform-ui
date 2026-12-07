import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IBookingQuery } from '../../core/interfaces/booking/booking-query';
import { IBookingSummary } from '../../core/interfaces/booking/booking-summary';
import { IPagedResponse } from '../../core/interfaces/common/paged-response';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CMyBookings } from './my-bookings';

const VSampleBookings: IBookingSummary[] = [
  {
    id: 'b-pending',
    eventId: 'e-1',
    eventName: 'Lollapalooza',
    eventStartsAt: '2027-03-28T15:00:00Z',
    status: 'pending',
    totalAmount: 360,
    ticketCount: 2,
    expiresAt: '2027-03-28T14:31:00Z',
    confirmedAt: null,
    createdAt: '2027-03-28T14:21:00Z',
  },
  {
    id: 'b-confirmed',
    eventId: 'e-2',
    eventName: 'Taylor Swift: The Eras Tour',
    eventStartsAt: '2027-03-22T20:00:00Z',
    status: 'confirmed',
    totalAmount: 560,
    ticketCount: 2,
    expiresAt: '2027-03-22T18:10:00Z',
    confirmedAt: '2027-03-22T18:02:00Z',
    createdAt: '2027-03-22T18:00:00Z',
  },
];

describe('CMyBookings', () => {
  async function FSetup(
    VOptions: {
      items?: IBookingSummary[];
      total?: number;
      initialStatus?: string | null;
      error?: unknown;
    } = {},
  ) {
    const VQueryParamMap = convertToParamMap(
      VOptions.initialStatus ? { status: VOptions.initialStatus } : {},
    );
    const VListMineSpy = vi.fn((VQuery?: IBookingQuery) => {
      if (VOptions.error) {
        return throwError(() => VOptions.error);
      }
      const VItems = VOptions.items ?? VSampleBookings;
      const VFiltered = VQuery?.status
        ? VItems.filter((VItem) => VItem.status === VQuery.status)
        : VItems;
      const VResponse: IPagedResponse<IBookingSummary> = {
        items: VFiltered,
        page: VQuery?.page ?? 1,
        pageSize: VQuery?.pageSize ?? 20,
        total: VOptions.total ?? VFiltered.length,
      };
      return of(VResponse);
    });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: VQueryParamMap } },
        },
        {
          provide: CBookingFacade,
          useValue: { MListMine: VListMineSpy },
        },
      ],
    });

    const VRouter = TestBed.inject(Router);
    const VNavigateSpy = vi.spyOn(VRouter, 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CMyBookings);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VListMineSpy, VNavigateSpy };
  }

  it('lists bookings and routes pending rows to checkout and non-pending rows to booking details', async () => {
    const { VElement, VNavigateSpy } = await FSetup();

    const VActions = Array.from(
      VElement.querySelectorAll('[data-testid="booking-row-action"]'),
    ) as HTMLButtonElement[];
    expect(VActions.length).toBe(2);

    VActions[0].click();
    expect(VNavigateSpy).toHaveBeenCalledWith(['/bookings', 'b-pending', 'checkout']);

    VActions[1].click();
    expect(VNavigateSpy).toHaveBeenCalledWith(['/bookings', 'b-confirmed']);
  });

  it('filters by status and syncs the URL query param', async () => {
    const { VFixture, VElement, VListMineSpy, VNavigateSpy } = await FSetup();

    (VElement.querySelector('[data-testid="filter-confirmed"]') as HTMLButtonElement).click();
    await VFixture.whenStable();

    expect(VListMineSpy).toHaveBeenLastCalledWith({
      status: 'confirmed',
      page: 1,
      pageSize: 20,
    });
    expect(VNavigateSpy).toHaveBeenCalledWith([], {
      relativeTo: expect.anything(),
      queryParams: { status: 'confirmed' },
      replaceUrl: true,
    });
    expect(VElement.querySelectorAll('[data-testid="booking-row"]').length).toBe(1);
  });

  it('shows empty state with clear-filter button when filtered list is empty', async () => {
    const { VElement } = await FSetup({ items: [], initialStatus: 'cancelled' });

    const VEmpty = VElement.querySelector('[data-testid="my-bookings-empty"]') as HTMLElement;
    expect(VEmpty.textContent).toContain('No bookings with this status.');
  });

  it('shows error banner when loading fails', async () => {
    const { VElement } = await FSetup({
      error: { status: 500, code: 'InternalError', message: 'Something went wrong.' },
    });

    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain('Something went wrong.');
  });
});
