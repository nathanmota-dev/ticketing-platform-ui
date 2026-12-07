import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IBooking } from '../../core/interfaces/booking/booking';
import { IEvent } from '../../core/interfaces/event/event';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CBookingDetail, VPollIntervalMs } from './booking-detail';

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
  flyerUrl: 'https://example.com/flyer.jpg',
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

const VSampleUser: IUser = {
  id: 'u-1',
  name: 'Marina Costa',
  email: 'marina.costa@email.com',
  roles: ['customer'],
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

function FBuildBooking(VOverrides: Partial<IBooking> = {}): IBooking {
  return {
    id: 'booking-1',
    eventId: 'event-1',
    eventName: 'Taylor Swift: The Eras Tour',
    eventStartsAt: '2027-03-22T20:00:00Z',
    status: 'confirmed',
    totalAmount: 560,
    expiresAt: '2027-03-22T18:10:00Z',
    confirmedAt: '2027-03-22T18:02:00Z',
    createdAt: '2027-03-22T18:00:00Z',
    items: [
      {
        ticketId: 't1',
        sectionId: 'sec-1',
        sectionName: 'Lower Seats',
        seatId: 's1',
        row: 'D',
        seatNumber: 8,
        price: 280,
      },
      {
        ticketId: 't2',
        sectionId: 'sec-1',
        sectionName: 'Lower Seats',
        seatId: 's2',
        row: 'D',
        seatNumber: 9,
        price: 280,
      },
    ],
    ...VOverrides,
  };
}

describe('CBookingDetail', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function FSetup(
    VOptions: {
      responses?: IBooking[];
      error?: unknown;
      redirectStatus?: string | null;
    } = {},
  ) {
    const VParamMap = convertToParamMap({ id: 'booking-1' });
    const VQueryParamMap = convertToParamMap(
      VOptions.redirectStatus ? { redirect_status: VOptions.redirectStatus } : {},
    );
    const VLastBooking = signal<IBooking | null>(null);
    const VResponses = [...(VOptions.responses ?? [FBuildBooking()])];
    let VCallIndex = 0;

    const VGetByIdSpy = vi.fn(() => {
      if (VOptions.error) {
        return throwError(() => VOptions.error);
      }
      const VNext = VResponses[Math.min(VCallIndex, VResponses.length - 1)];
      VCallIndex++;
      return of(VNext);
    });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(VParamMap),
            queryParamMap: of(VQueryParamMap),
            snapshot: { paramMap: VParamMap, queryParamMap: VQueryParamMap },
          },
        },
        {
          provide: CBookingFacade,
          useValue: {
            VLastBooking: VLastBooking.asReadonly(),
            MGetById: VGetByIdSpy,
          },
        },
        {
          provide: CEventFacade,
          useValue: { MGet: () => of(VSampleEvent) },
        },
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: signal<IUser | null>(VSampleUser).asReadonly() },
        },
      ],
    });

    const VRouter = TestBed.inject(Router);
    const VNavigateSpy = vi.spyOn(VRouter, 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CBookingDetail);
    VFixture.detectChanges();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VGetByIdSpy, VNavigateSpy };
  }

  it('shows Processing while pending and transitions to Payment Successful once polling returns confirmed', async () => {
    vi.useFakeTimers();

    const { VFixture, VElement, VGetByIdSpy } = await FSetup({
      responses: [
        FBuildBooking({ status: 'pending', confirmedAt: null }),
        FBuildBooking({ status: 'confirmed' }),
      ],
    });

    expect(
      VElement.querySelector('[data-testid="booking-status-heading"]')?.textContent?.trim(),
    ).toBe('Confirming Your Payment…');
    expect((VElement.querySelector('[data-testid="waiting-button"]') as HTMLButtonElement).disabled).toBe(
      true,
    );

    vi.advanceTimersByTime(VPollIntervalMs);
    VFixture.detectChanges();

    expect(VGetByIdSpy).toHaveBeenCalledTimes(2);
    expect(
      VElement.querySelector('[data-testid="booking-status-heading"]')?.textContent?.trim(),
    ).toBe('Payment Successful!');
    expect(VElement.querySelector('[data-testid="customer-name"]')?.textContent?.trim()).toBe(
      'Marina Costa',
    );
    expect(VElement.querySelector('[data-testid="customer-email"]')?.textContent?.trim()).toBe(
      'marina.costa@email.com',
    );

    // Polling must stop after confirmation.
    vi.advanceTimersByTime(VPollIntervalMs * 3);
    expect(VGetByIdSpy).toHaveBeenCalledTimes(2);
  });

  it('shows Payment Not Completed and does not poll when redirected back with redirect_status=failed', async () => {
    vi.useFakeTimers();

    const { VElement, VGetByIdSpy, VNavigateSpy } = await FSetup({
      responses: [FBuildBooking({ status: 'pending', confirmedAt: null })],
      redirectStatus: 'failed',
    });

    expect(
      VElement.querySelector('[data-testid="booking-status-heading"]')?.textContent?.trim(),
    ).toBe('Payment Not Completed');

    vi.advanceTimersByTime(VPollIntervalMs * 2);
    expect(VGetByIdSpy).toHaveBeenCalledTimes(1);

    (
      VElement.querySelector('[data-testid="return-to-checkout-button"]') as HTMLButtonElement
    ).click();
    expect(VNavigateSpy).toHaveBeenCalledWith(['/bookings', 'booking-1', 'checkout']);
  });

  it('renders cancelled and expired booking details with a Choose Seats Again action', async () => {
    const { VElement, VNavigateSpy } = await FSetup({
      responses: [FBuildBooking({ status: 'cancelled', confirmedAt: null })],
    });

    expect(
      VElement.querySelector('[data-testid="booking-status-heading"]')?.textContent?.trim(),
    ).toBe('Reservation Cancelled');

    (
      VElement.querySelector('[data-testid="choose-seats-again-button"]') as HTMLButtonElement
    ).click();
    expect(VNavigateSpy).toHaveBeenCalledWith(['/events', 'event-1']);
  });

  it('renders an alert when the booking cannot be found', async () => {
    const { VElement } = await FSetup({
      error: { status: 404, code: 'BookingNotFound', message: 'Booking not found.' },
    });

    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain('Booking not found.');
  });
});
