import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IBooking } from '../../core/interfaces/booking/booking';
import { IEvent } from '../../core/interfaces/event/event';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CToastService } from '../../core/services/toast-service';
import { CCheckout } from './checkout';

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

function FBuildBooking(VOverrides: Partial<IBooking> = {}): IBooking {
  return {
    id: 'booking-1',
    eventId: 'event-1',
    eventName: 'Taylor Swift: The Eras Tour',
    eventStartsAt: '2027-03-22T20:00:00Z',
    status: 'pending',
    totalAmount: 560,
    expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
    confirmedAt: null,
    createdAt: new Date().toISOString(),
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

describe('CCheckout', () => {
  async function FSetup(
    VOptions: {
      booking?: IBooking;
      bookingError?: unknown;
    } = {},
  ) {
    const VParamMap = convertToParamMap({ id: 'booking-1' });
    const VInfoToast = vi.fn();
    const VLastBooking = signal<IBooking | null>(null);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(VParamMap),
            snapshot: { paramMap: VParamMap },
          },
        },
        {
          provide: CBookingFacade,
          useValue: {
            VLastBooking: VLastBooking.asReadonly(),
            MGetById: () =>
              VOptions.bookingError
                ? throwError(() => VOptions.bookingError)
                : of(VOptions.booking ?? FBuildBooking()),
          },
        },
        {
          provide: CEventFacade,
          useValue: { MGet: () => of(VSampleEvent) },
        },
        {
          provide: CToastService,
          useValue: { MInfo: VInfoToast },
        },
      ],
    });

    const VFixture = TestBed.createComponent(CCheckout);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VInfoToast };
  }

  it('renders booking items, total, hold timer and UI-only payment form', async () => {
    const { VElement } = await FSetup();

    expect(VElement.querySelectorAll('[data-testid="checkout-ticket-item"]').length).toBe(2);
    expect(VElement.textContent).toContain('Lower Seats, Row D, Seat 8');
    expect(VElement.querySelector('[data-testid="checkout-total"]')?.textContent).toContain('560');
    expect(VElement.querySelector('[data-testid="hold-timer"]')?.textContent).toMatch(/\d{2}:\d{2}/);
  });

  it('shows an info toast when Pay or Cancel is clicked (UI-only in Part 1)', async () => {
    const { VFixture, VElement, VInfoToast } = await FSetup();

    const VCheckbox = VElement.querySelector('[data-testid="privacy-checkbox"]') as HTMLInputElement;
    VCheckbox.checked = true;
    VCheckbox.dispatchEvent(new Event('change'));
    await VFixture.whenStable();

    (VElement.querySelector('[data-testid="pay-button"]') as HTMLButtonElement).click();
    (VElement.querySelector('[data-testid="cancel-reservation-button"]') as HTMLButtonElement).click();

    expect(VInfoToast).toHaveBeenCalledTimes(2);
  });

  it('shows expired banner and disables payment when the hold has expired', async () => {
    const { VElement } = await FSetup({
      booking: FBuildBooking({ expiresAt: new Date(Date.now() - 10_000).toISOString() }),
    });

    expect(VElement.querySelector('[data-testid="booking-expired-banner"]')).not.toBeNull();
    expect(VElement.querySelector('[data-testid="hold-timer"]')?.textContent).toContain('00:00');
    expect(VElement.querySelector('[data-testid="cancel-reservation-button"]')).toBeNull();
  });

  it('renders an alert when the booking is not found', async () => {
    const { VElement } = await FSetup({
      bookingError: { status: 404, code: 'BookingNotFound', message: 'Booking not found.' },
    });

    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain('Booking not found.');
  });
});
