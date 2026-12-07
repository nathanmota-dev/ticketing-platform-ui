import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { IBooking } from '../../core/interfaces/booking/booking';
import { IEvent } from '../../core/interfaces/event/event';
import { IEventTickets } from '../../core/interfaces/ticket/event-tickets';
import { TSeatStreamEvent } from '../../core/interfaces/ticket/seat-change';
import { ISectionSeats } from '../../core/interfaces/ticket/section-seats';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CToastService } from '../../core/services/toast-service';
import { CWaitingQueueFacade } from '../../core/services/waiting-queue-facade';
import { CChooseSeat } from './choose-seat';

const VSampleEvent: IEvent = {
  id: 'event-1',
  name: 'Taylor Swift: The Eras Tour',
  description: null,
  category: 'Concert',
  startsAt: '2027-03-22T20:00:00Z',
  endsAt: null,
  status: 'published',
  organizerId: 'org-1',
  venue: { id: 'v1', name: 'Royal Albert Hall', city: 'London', state: 'LDN', country: 'UK' },
  flyerKey: null,
  flyerUrl: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

const VSampleAvailability: IEventTickets = {
  eventId: 'event-1',
  sections: [
    {
      sectionId: 'sec-lower',
      name: 'Lower Seats',
      type: 'seated',
      capacity: 2,
      ticketCount: 2,
      currentBatch: { number: 1, price: 280, quantity: 2, available: 2 },
      batches: [{ number: 1, price: 280, quantity: 2, available: 2 }],
    },
    {
      sectionId: 'sec-floor',
      name: 'Floor',
      type: 'general_admission',
      capacity: 100,
      ticketCount: 100,
      currentBatch: { number: 1, price: 180, quantity: 100, available: 50 },
      batches: [{ number: 1, price: 180, quantity: 100, available: 50 }],
    },
  ],
};

const VSampleSeats: ISectionSeats = {
  eventId: 'event-1',
  section: VSampleAvailability.sections[0],
  seats: [
    {
      seatId: 's1',
      row: 'D',
      number: 8,
      ticketId: 't1',
      batchNumber: 1,
      price: 280,
      status: 'available',
    },
    {
      seatId: 's2',
      row: 'D',
      number: 9,
      ticketId: 't2',
      batchNumber: 1,
      price: 280,
      status: 'available',
    },
  ],
};

const VCreatedBooking: IBooking = {
  id: 'booking-99',
  eventId: 'event-1',
  eventName: VSampleEvent.name,
  eventStartsAt: VSampleEvent.startsAt,
  status: 'pending',
  totalAmount: 280,
  expiresAt: '2027-03-22T20:10:00Z',
  confirmedAt: null,
  createdAt: '2027-03-22T20:00:00Z',
  items: [
    {
      ticketId: 't1',
      sectionId: 'sec-lower',
      sectionName: 'Lower Seats',
      seatId: 's1',
      row: 'D',
      seatNumber: 8,
      price: 280,
    },
  ],
};

describe('CChooseSeat', () => {
  async function FSetup(
    VOptions: {
      sectionParam?: string;
      reserveError?: unknown;
    } = {},
  ) {
    const VParamMap = convertToParamMap({ id: 'event-1' });
    const VQueryMap = convertToParamMap(
      VOptions.sectionParam ? { section: VOptions.sectionParam } : {},
    );
    const VStream$ = new Subject<TSeatStreamEvent>();
    const VReserveSpy = vi.fn(() =>
      VOptions.reserveError ? throwError(() => VOptions.reserveError) : of(VCreatedBooking),
    );
    const VClearQueue = vi.fn();
    const VWarnToast = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(VParamMap),
            queryParamMap: of(VQueryMap),
            snapshot: { paramMap: VParamMap, queryParamMap: VQueryMap },
          },
        },
        {
          provide: CEventFacade,
          useValue: { MGet: () => of(VSampleEvent) },
        },
        {
          provide: CTicketFacade,
          useValue: {
            MGetAvailability: () => of(VSampleAvailability),
            MGetSectionSeats: () => of(VSampleSeats),
            MStreamSeatChanges: () => VStream$.asObservable(),
          },
        },
        {
          provide: CBookingFacade,
          useValue: { MReserve: VReserveSpy },
        },
        {
          provide: CWaitingQueueFacade,
          useValue: { MClear: VClearQueue },
        },
        {
          provide: CToastService,
          useValue: { MWarning: VWarnToast },
        },
      ],
    });

    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CChooseSeat);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VStream$, VReserveSpy, VNavigate, VClearQueue, VWarnToast };
  }

  it('selects seats, reserves via POST /bookings, and navigates to checkout', async () => {
    const { VFixture, VElement, VReserveSpy, VNavigate } = await FSetup({
      sectionParam: 'sec-lower',
    });

    const VSeatButton = VElement.querySelector('[data-seat-id="s1"]') as HTMLButtonElement;
    VSeatButton.click();
    await VFixture.whenStable();

    const VReserveBtn = VElement.querySelector('[data-testid="reserve-button"]') as HTMLButtonElement;
    expect(VReserveBtn.disabled).toBe(false);
    VReserveBtn.click();

    expect(VReserveSpy).toHaveBeenCalledWith({
      eventId: 'event-1',
      ticketIds: ['t1'],
      generalAdmission: [],
    });
    expect(VNavigate).toHaveBeenCalledWith(['/bookings', 'booking-99', 'checkout']);
  });

  it('removes a selected seat and warns when SSE marks it taken by another buyer', async () => {
    const { VFixture, VElement, VStream$, VWarnToast } = await FSetup({ sectionParam: 'sec-lower' });

    (VElement.querySelector('[data-seat-id="s1"]') as HTMLButtonElement).click();
    await VFixture.whenStable();
    expect(VElement.querySelectorAll('[data-testid="selected-seat-item"]').length).toBe(1);

    VStream$.next({
      type: 'seats',
      change: {
        eventId: 'event-1',
        occurredAt: '2026-12-07T10:00:00Z',
        seats: [{ sectionId: 'sec-lower', seatId: 's1', ticketId: 't1', status: 'taken' }],
      },
    });
    await VFixture.whenStable();

    expect(VElement.querySelectorAll('[data-testid="selected-seat-item"]').length).toBe(0);
    expect(VWarnToast).toHaveBeenCalledWith('Row D, Seat 8 was just taken by another buyer.');
  });

  it('redirects back to the waiting line on 403 WaitingQueuePassRequired during reserve', async () => {
    const { VFixture, VElement, VNavigate, VClearQueue } = await FSetup({
      sectionParam: 'sec-lower',
      reserveError: {
        status: 403,
        code: 'WaitingQueuePassRequired',
        message: 'Join the waiting queue.',
      },
    });

    (VElement.querySelector('[data-seat-id="s1"]') as HTMLButtonElement).click();
    await VFixture.whenStable();
    (VElement.querySelector('[data-testid="reserve-button"]') as HTMLButtonElement).click();

    expect(VClearQueue).toHaveBeenCalledOnce();
    expect(VNavigate).toHaveBeenCalledWith(['/events', 'event-1', 'queue'], {
      queryParams: { section: 'sec-lower' },
    });
  });

  it('switches to a general admission section and updates quantity', async () => {
    const { VFixture, VElement } = await FSetup({ sectionParam: 'sec-floor' });

    const VInc = VElement.querySelector('button[aria-label="Increase quantity"]') as HTMLButtonElement;
    VInc.click();
    await VFixture.whenStable();
    VInc.click();
    await VFixture.whenStable();

    expect(VElement.querySelector('[data-testid="ga-quantity"]')?.textContent?.trim()).toBe('2');
    expect(VElement.querySelectorAll('[data-testid="selected-ga-item"]').length).toBe(1);
  });

  it('does not warn about SSE taken seats caused by the buyer own in-flight reservation', async () => {
    const VReserveSubject$ = new Subject<IBooking>();
    const VStream$ = new Subject<TSeatStreamEvent>();
    const VWarnToast = vi.fn();
    const VParamMap = convertToParamMap({ id: 'event-1' });
    const VQueryMap = convertToParamMap({ section: 'sec-lower' });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(VParamMap),
            queryParamMap: of(VQueryMap),
            snapshot: { paramMap: VParamMap, queryParamMap: VQueryMap },
          },
        },
        { provide: CEventFacade, useValue: { MGet: () => of(VSampleEvent) } },
        {
          provide: CTicketFacade,
          useValue: {
            MGetAvailability: () => of(VSampleAvailability),
            MGetSectionSeats: () => of(VSampleSeats),
            MStreamSeatChanges: () => VStream$.asObservable(),
          },
        },
        { provide: CBookingFacade, useValue: { MReserve: () => VReserveSubject$.asObservable() } },
        { provide: CWaitingQueueFacade, useValue: { MClear: vi.fn() } },
        { provide: CToastService, useValue: { MWarning: VWarnToast } },
      ],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    const VFixture = TestBed.createComponent(CChooseSeat);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    (VElement.querySelector('[data-seat-id="s1"]') as HTMLButtonElement).click();
    await VFixture.whenStable();
    (VElement.querySelector('[data-testid="reserve-button"]') as HTMLButtonElement).click();

    // SSE broadcasts the seat as taken right before POST /api/bookings resolves.
    VStream$.next({
      type: 'seats',
      change: {
        eventId: 'event-1',
        occurredAt: '2026-12-07T10:00:00Z',
        seats: [{ sectionId: 'sec-lower', seatId: 's1', ticketId: 't1', status: 'taken' }],
      },
    });
    await VFixture.whenStable();

    expect(VWarnToast).not.toHaveBeenCalled();

    VReserveSubject$.next(VCreatedBooking);
    VReserveSubject$.complete();
  });
});
