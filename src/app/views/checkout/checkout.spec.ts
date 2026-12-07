import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { Stripe } from '@stripe/stripe-js';
import { of, throwError } from 'rxjs';
import { IBooking } from '../../core/interfaces/booking/booking';
import { ICheckoutResponse } from '../../core/interfaces/booking/checkout-response';
import { IEvent } from '../../core/interfaces/event/event';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CStripeLoaderService } from '../../features/checkout/services/stripe-loader-service';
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

const VSampleCheckout: ICheckoutResponse = {
  paymentId: 'pay-1',
  clientSecret: 'pi_123_secret_456',
  publishableKey: 'pk_test_123',
  amount: 560,
  currency: 'brl',
  expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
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
      checkoutError?: unknown;
      cancelResult?: IBooking;
      cancelError?: unknown;
    } = {},
  ) {
    const VParamMap = convertToParamMap({ id: 'booking-1' });
    const VLastBooking = signal<IBooking | null>(null);
    const VListeners = new Map<string, () => void>();
    const VMockStripe = {
      elements: vi.fn().mockReturnValue({
        create: vi.fn().mockReturnValue({
          on: vi.fn((VEvent: string, VHandler: () => void) => VListeners.set(VEvent, VHandler)),
          mount: vi.fn(),
          destroy: vi.fn(),
        }),
      }),
      confirmPayment: vi.fn().mockResolvedValue({ paymentIntent: { status: 'succeeded' } }),
    } as unknown as Stripe;

    const VCheckoutSpy = vi.fn(() =>
      VOptions.checkoutError
        ? throwError(() => VOptions.checkoutError)
        : of(VSampleCheckout),
    );
    const VCancelSpy = vi.fn(() =>
      VOptions.cancelError
        ? throwError(() => VOptions.cancelError)
        : of(VOptions.cancelResult ?? FBuildBooking({ status: 'cancelled' })),
    );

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
            MCheckout: VCheckoutSpy,
            MCancel: VCancelSpy,
          },
        },
        {
          provide: CEventFacade,
          useValue: { MGet: () => of(VSampleEvent) },
        },
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: signal(null).asReadonly() },
        },
        {
          provide: CStripeLoaderService,
          useValue: { MLoad: vi.fn().mockResolvedValue(VMockStripe) },
        },
      ],
    });

    const VRouter = TestBed.inject(Router);
    const VNavigateSpy = vi.spyOn(VRouter, 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CCheckout);
    await VFixture.whenStable();
    await Promise.resolve();
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return {
      VFixture,
      VElement,
      VCheckoutSpy,
      VCancelSpy,
      VNavigateSpy,
      MTriggerStripe: (VEvent: string) => VListeners.get(VEvent)?.(),
    };
  }

  it('renders booking items, starts checkout automatically, and navigates to /bookings/:id on payment submit', async () => {
    const { VFixture, VElement, VCheckoutSpy, VNavigateSpy, MTriggerStripe } = await FSetup();

    expect(VElement.querySelectorAll('[data-testid="checkout-ticket-item"]').length).toBe(2);
    expect(VElement.textContent).toContain('Lower Seats, Row D, Seat 8');
    expect(VElement.querySelector('[data-testid="checkout-total"]')?.textContent).toContain('560');
    expect(VElement.querySelector('[data-testid="hold-timer"]')?.textContent).toMatch(/\d{2}:\d{2}/);
    expect(VCheckoutSpy).toHaveBeenCalledWith('booking-1');

    MTriggerStripe('ready');
    const VCheckbox = VElement.querySelector('[data-testid="privacy-checkbox"]') as HTMLInputElement;
    VCheckbox.checked = true;
    VCheckbox.dispatchEvent(new Event('change'));
    await VFixture.whenStable();

    (VElement.querySelector('[data-testid="pay-button"]') as HTMLButtonElement).click();
    await Promise.resolve();
    await VFixture.whenStable();

    expect(VNavigateSpy).toHaveBeenCalledWith(['/bookings', 'booking-1']);
  });

  it('opens the spartan confirmation modal and updates the page state to cancelled without navigating away', async () => {
    const { VFixture, VElement, VCancelSpy, VNavigateSpy } = await FSetup();

    (
      VElement.querySelector('[data-testid="cancel-reservation-button"]') as HTMLButtonElement
    ).click();
    await VFixture.whenStable();

    (
      document.querySelector('[data-testid="cancel-dialog-confirm-button"]') as HTMLButtonElement
    ).click();
    await VFixture.whenStable();

    expect(VCancelSpy).toHaveBeenCalledWith('booking-1');
    expect(VNavigateSpy).not.toHaveBeenCalled();
    expect(VElement.querySelector('[data-testid="booking-cancelled-banner"]')).not.toBeNull();
    expect(VElement.querySelector('[data-testid="cancel-reservation-button"]')).toBeNull();
    expect(VElement.querySelector('[data-testid="payment-unavailable"]')).not.toBeNull();
  });

  it('redirects to booking details when cancellation fails with PaymentInProgress', async () => {
    const { VFixture, VElement, VNavigateSpy } = await FSetup({
      cancelError: { status: 409, code: 'PaymentInProgress', message: 'In progress' },
    });

    (
      VElement.querySelector('[data-testid="cancel-reservation-button"]') as HTMLButtonElement
    ).click();
    await VFixture.whenStable();

    (
      document.querySelector('[data-testid="cancel-dialog-confirm-button"]') as HTMLButtonElement
    ).click();
    await VFixture.whenStable();

    expect(VNavigateSpy).toHaveBeenCalledWith(['/bookings', 'booking-1']);
  });

  it('shows HoldTooShort checkout error without crashing', async () => {
    const { VElement } = await FSetup({
      checkoutError: {
        status: 409,
        code: 'HoldTooShort',
        message: "Too little time is left on the booking's hold to pay.",
      },
    });

    expect(VElement.querySelector('[data-testid="checkout-init-error"]')?.textContent).toContain(
      "Too little time is left on the booking's hold to pay.",
    );
  });

  it('shows expired banner and does not start checkout when the hold has expired', async () => {
    const { VElement, VCheckoutSpy } = await FSetup({
      booking: FBuildBooking({ expiresAt: new Date(Date.now() - 10_000).toISOString() }),
    });

    expect(VCheckoutSpy).not.toHaveBeenCalled();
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
