import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CButton } from '../../core/components/button/button';
import { FActionErrorMessage, FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IBooking } from '../../core/interfaces/booking/booking';
import { ICheckoutResponse } from '../../core/interfaces/booking/checkout-response';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CCancelBookingDialog } from '../../features/checkout/components/cancel-booking-dialog/cancel-booking-dialog';
import { CCheckoutSkeleton } from '../../features/checkout/components/checkout-skeleton/checkout-skeleton';
import { CPaymentDetailsCard } from '../../features/checkout/components/payment-details-card/payment-details-card';
import { CBookingSteps } from '../../shared/components/booking-steps/booking-steps';

/**
 * Step 5 of the consumer flow ("Checkout"): displays the reserved tickets and live hold countdown,
 * starts a Stripe PaymentIntent via `POST /api/bookings/{id}/checkout`, mounts Stripe Payment Element
 * for card or Pix payment, and allows cancelling the pending reservation through a confirmation modal.
 */
@Component({
  selector: 'app-checkout',
  imports: [
    CBookingSteps,
    CButton,
    CCancelBookingDialog,
    CCheckoutSkeleton,
    CPaymentDetailsCard,
    CurrencyPipe,
    DatePipe,
    RouterLink,
  ],
  templateUrl: './checkout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCheckout {
  private readonly VBookingFacade = inject(CBookingFacade);
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VRoute = inject(ActivatedRoute);
  private readonly VRouter = inject(Router);
  private readonly VTitle = inject(Title);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VBookingId = toSignal(
    this.VRoute.paramMap.pipe(map((VParams) => VParams.get('id') ?? '')),
    { initialValue: this.VRoute.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly VBookingResource = rxResource({
    params: () => this.VBookingId() || undefined,
    stream: ({ params }) => this.VBookingFacade.MGetById(params),
  });

  private readonly VBookingOverride = signal<IBooking | null>(null);

  protected readonly VBooking = computed<IBooking | undefined>(() => {
    const VOverride = this.VBookingOverride();
    if (VOverride && VOverride.id === this.VBookingId()) {
      return VOverride;
    }
    if (this.VBookingResource.hasValue()) {
      return this.VBookingResource.value();
    }
    const VCached = this.VBookingFacade.VLastBooking();
    return VCached && VCached.id === this.VBookingId() ? VCached : undefined;
  });

  protected readonly VEventResource = rxResource({
    params: () => this.VBooking()?.eventId,
    stream: ({ params }) => this.VEventFacade.MGet(params),
  });

  protected readonly VEventData = computed(() =>
    this.VEventResource.hasValue() ? this.VEventResource.value() : undefined,
  );

  protected readonly VLoadError = computed(() => {
    if (this.VBooking()) {
      return '';
    }
    const VError = this.VBookingResource.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.BookingNotFound) : '';
  });

  protected readonly VLoading = computed(() => !this.VLoadError() && !this.VBooking());

  protected readonly VCheckoutSession = signal<ICheckoutResponse | null>(null);
  protected readonly VCheckoutLoading = signal(false);
  protected readonly VCheckoutError = signal('');
  protected readonly VCanRetryCheckout = signal(false);
  protected readonly VPaymentSubmitting = signal(false);
  protected readonly VCancelling = signal(false);

  private readonly VNowMs = signal(Date.now());
  private VCheckoutRequestedForId = '';
  private VExpiryReloadedForId = '';

  protected readonly VRemainingSeconds = computed(() => {
    const VBooking = this.VBooking();
    if (!VBooking || VBooking.status !== 'pending') {
      return 0;
    }
    const VExpiresMs = Date.parse(VBooking.expiresAt);
    if (Number.isNaN(VExpiresMs)) {
      return 0;
    }
    return Math.max(0, Math.floor((VExpiresMs - this.VNowMs()) / 1000));
  });

  protected readonly VFormattedTimer = computed(() => FFormatCountdown(this.VRemainingSeconds()));
  protected readonly VIsExpired = computed(() => {
    const VBooking = this.VBooking();
    if (!VBooking) {
      return false;
    }
    return (
      VBooking.status === 'expired' ||
      (VBooking.status === 'pending' && this.VRemainingSeconds() <= 0)
    );
  });
  protected readonly VIsPendingActive = computed(
    () => this.VBooking()?.status === 'pending' && !this.VIsExpired(),
  );

  constructor() {
    const VInterval = setInterval(() => this.VNowMs.set(Date.now()), 1000);
    this.VDestroyRef.onDestroy(() => clearInterval(VInterval));

    effect(() => {
      const VBooking = this.VBooking();
      if (VBooking) {
        this.VTitle.setTitle(`Checkout · ${VBooking.eventName} · Ticketer`);
      }
    });

    // Reset local checkout state if navigating between different bookings.
    effect(() => {
      const VId = this.VBookingId();
      if (this.VCheckoutRequestedForId && this.VCheckoutRequestedForId !== VId) {
        this.VBookingOverride.set(null);
        this.VCheckoutSession.set(null);
        this.VCheckoutError.set('');
        this.VCanRetryCheckout.set(false);
        this.VCheckoutRequestedForId = '';
        this.VExpiryReloadedForId = '';
      }
    });

    // Automatically start or resume the Stripe PaymentIntent for an active pending booking.
    effect(() => {
      const VBooking = this.VBooking();
      if (!VBooking || !this.VIsPendingActive()) {
        return;
      }
      if (this.VCheckoutRequestedForId === VBooking.id) {
        return;
      }
      this.MStartCheckout(VBooking.id);
    });

    // When the countdown reaches 00:00 while pending and not mid-payment, sync lazy expiry with the API.
    effect(() => {
      const VBooking = this.VBooking();
      if (
        !VBooking ||
        VBooking.status !== 'pending' ||
        this.VRemainingSeconds() > 0 ||
        this.VPaymentSubmitting() ||
        this.VCancelling() ||
        this.VExpiryReloadedForId === VBooking.id
      ) {
        return;
      }
      this.VExpiryReloadedForId = VBooking.id;
      this.VBookingOverride.set(null);
      this.VBookingResource.reload();
    });
  }

  MReload(): void {
    this.VBookingOverride.set(null);
    this.VBookingResource.reload();
  }

  MRetryCheckout(): void {
    const VBooking = this.VBooking();
    if (!VBooking || !this.VIsPendingActive()) {
      return;
    }
    this.VCheckoutRequestedForId = '';
    this.MStartCheckout(VBooking.id);
  }

  MOnPaymentSubmitted(): void {
    const VBooking = this.VBooking();
    if (!VBooking) {
      return;
    }
    void this.VRouter.navigate(['/bookings', VBooking.id]);
  }

  MOnPaymentSubmittingChange(VSubmitting: boolean): void {
    this.VPaymentSubmitting.set(VSubmitting);
  }

  MConfirmCancel(): void {
    const VBooking = this.VBooking();
    if (!VBooking || this.VCancelling() || !this.VIsPendingActive()) {
      return;
    }

    this.VCancelling.set(true);
    this.VBookingFacade
      .MCancel(VBooking.id)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VCancelled) => {
          this.VCancelling.set(false);
          this.VCheckoutSession.set(null);
          this.VCheckoutError.set('');
          this.VBookingOverride.set(VCancelled);
        },
        error: (VError: IAppError) => {
          this.VCancelling.set(false);
          if (VError.code === 'PaymentInProgress') {
            void this.VRouter.navigate(['/bookings', VBooking.id]);
            return;
          }
          if (VError.code === 'BookingExpired' || VError.code === 'InvalidBookingStatus') {
            this.VBookingOverride.set(null);
            this.VBookingResource.reload();
          }
        },
      });
  }

  private MStartCheckout(VBookingId: string): void {
    this.VCheckoutRequestedForId = VBookingId;
    this.VCheckoutLoading.set(true);
    this.VCheckoutError.set('');
    this.VCanRetryCheckout.set(false);

    this.VBookingFacade
      .MCheckout(VBookingId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VCheckout) => {
          this.VCheckoutLoading.set(false);
          this.VCheckoutSession.set(VCheckout);
        },
        error: (VError: IAppError) => {
          this.VCheckoutLoading.set(false);
          if (VError.code === 'BookingExpired' || VError.code === 'InvalidBookingStatus') {
            this.VBookingOverride.set(null);
            this.VBookingResource.reload();
            return;
          }
          this.VCheckoutError.set(FActionErrorMessage(VError));
          this.VCanRetryCheckout.set(
            VError.code === 'PaymentProviderUnavailable' || VError.status === 0 || VError.status >= 500,
          );
        },
      });
  }
}

function FFormatCountdown(VTotalSeconds: number): string {
  const VSafe = Math.max(0, VTotalSeconds);
  const VMinutes = Math.floor(VSafe / 60);
  const VSeconds = VSafe % 60;
  return `${String(VMinutes).padStart(2, '0')}:${String(VSeconds).padStart(2, '0')}`;
}
