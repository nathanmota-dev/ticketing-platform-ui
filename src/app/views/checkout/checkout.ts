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
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CButton } from '../../core/components/button/button';
import { FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IBooking } from '../../core/interfaces/booking/booking';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CToastService } from '../../core/services/toast-service';
import { CPaymentDetailsCard } from '../../features/checkout/components/payment-details-card/payment-details-card';
import { CBookingSteps } from '../../shared/components/booking-steps/booking-steps';

/**
 * Step 5 of the consumer flow ("Checkout" — UI preview for Part 1):
 * shows the real reserved booking items and live 10-minute hold countdown, paired with the
 * UI-only payment form and cancel link (actual payment and cancellation are wired in Part 2).
 */
@Component({
  selector: 'app-checkout',
  imports: [CBookingSteps, CButton, CPaymentDetailsCard, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './checkout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCheckout {
  private readonly VBookingFacade = inject(CBookingFacade);
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VToast = inject(CToastService);
  private readonly VRoute = inject(ActivatedRoute);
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

  protected readonly VBooking = computed<IBooking | undefined>(() => {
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

  private readonly VNowMs = signal(Date.now());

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
    return VBooking.status === 'expired' || (VBooking.status === 'pending' && this.VRemainingSeconds() <= 0);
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
  }

  MReload(): void {
    this.VBookingResource.reload();
  }

  MOnPayAttempt(): void {
    this.VToast.MInfo(
      'Payment confirmation will be available in the next step. Your seats are currently held.',
    );
  }

  MOnCancelClick(): void {
    this.VToast.MInfo('Reservation cancellation will be connected in the next step.');
  }
}

function FFormatCountdown(VTotalSeconds: number): string {
  const VSafe = Math.max(0, VTotalSeconds);
  const VMinutes = Math.floor(VSafe / 60);
  const VSeconds = VSafe % 60;
  return `${String(VMinutes).padStart(2, '0')}:${String(VSeconds).padStart(2, '0')}`;
}
