import { CurrencyPipe } from '@angular/common';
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
import { EMPTY, catchError, map, Subscription, switchMap, timer } from 'rxjs';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CButton } from '../../core/components/button/button';
import { FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IBooking } from '../../core/interfaces/booking/booking';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CBookingDetailSkeleton } from '../../features/booking-detail/components/booking-detail-skeleton/booking-detail-skeleton';
import { CTicketPassCard } from '../../features/booking-detail/components/ticket-pass-card/ticket-pass-card';
import { CBookingSteps } from '../../shared/components/booking-steps/booking-steps';

export const VPollIntervalMs = 3000;
export const VMaxPollAttempts = 40;

/**
 * Step 6 & 7 of the consumer flow ("Get Ticket" — Processing & Confirmed) and the Details view
 * opened from My Bookings for confirmed, cancelled, or expired bookings.
 *
 * When a booking is still `pending`, polls `GET /api/bookings/{id}` every 3 seconds until Stripe's
 * webhook transitions it to `confirmed` (or until it becomes `expired` / `cancelled`).
 */
@Component({
  selector: 'app-booking-detail',
  imports: [
    CBackLink,
    CBookingDetailSkeleton,
    CBookingSteps,
    CButton,
    CTicketPassCard,
    CurrencyPipe,
    RouterLink,
  ],
  templateUrl: './booking-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CBookingDetail {
  private readonly VBookingFacade = inject(CBookingFacade);
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VAuthFacade = inject(CAuthFacade);
  private readonly VRoute = inject(ActivatedRoute);
  private readonly VRouter = inject(Router);
  private readonly VTitle = inject(Title);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VBookingId = toSignal(
    this.VRoute.paramMap.pipe(map((VParams) => VParams.get('id') ?? '')),
    { initialValue: this.VRoute.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly VRedirectStatus = toSignal(
    this.VRoute.queryParamMap.pipe(map((VParams) => VParams.get('redirect_status'))),
    { initialValue: this.VRoute.snapshot.queryParamMap.get('redirect_status') },
  );

  protected readonly VBookingResource = rxResource({
    params: () => this.VBookingId() || undefined,
    stream: ({ params }) => this.VBookingFacade.MGetById(params),
  });

  private readonly VPolledBooking = signal<IBooking | null>(null);
  protected readonly VPollTimedOut = signal(false);
  protected readonly VCheckingStatus = signal(false);

  protected readonly VBooking = computed<IBooking | undefined>(() => {
    const VPolled = this.VPolledBooking();
    if (VPolled && VPolled.id === this.VBookingId()) {
      return VPolled;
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

  protected readonly VFlyerUrl = computed(() =>
    this.VEventResource.hasValue() ? this.VEventResource.value().flyerUrl : null,
  );

  protected readonly VCurrentUser = this.VAuthFacade.VCurrentUser;

  protected readonly VLoadError = computed(() => {
    if (this.VBooking()) {
      return '';
    }
    const VError = this.VBookingResource.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.BookingNotFound) : '';
  });

  protected readonly VLoading = computed(() => !this.VLoadError() && !this.VBooking());

  protected readonly VIsRedirectFailed = computed(
    () => this.VBooking()?.status === 'pending' && this.VRedirectStatus() === 'failed',
  );

  protected readonly VIsProcessing = computed(
    () => this.VBooking()?.status === 'pending' && !this.VIsRedirectFailed(),
  );

  protected readonly VShowStepper = computed(() => {
    const VStatus = this.VBooking()?.status;
    return VStatus === 'pending' || VStatus === 'confirmed';
  });

  private VPollSub: Subscription | null = null;
  private VPollBookingId = '';

  constructor() {
    this.VDestroyRef.onDestroy(() => this.MStopPolling());

    effect(() => {
      const VBooking = this.VBooking();
      if (!VBooking) {
        return;
      }
      const VPrefix =
        VBooking.status === 'confirmed'
          ? 'Get Ticket'
          : VBooking.status === 'pending'
            ? 'Confirming Payment'
            : 'Booking Details';
      this.VTitle.setTitle(`${VPrefix} · ${VBooking.eventName} · Ticketer`);
    });

    // Reset polled state when navigating between bookings.
    effect(() => {
      const VId = this.VBookingId();
      if (this.VPollBookingId && this.VPollBookingId !== VId) {
        this.MStopPolling();
        this.VPolledBooking.set(null);
        this.VPollTimedOut.set(false);
      }
    });

    // Poll while pending (unless redirected back with a failed Stripe status or timed out).
    effect(() => {
      const VBooking = this.VBooking();
      if (!VBooking || !this.VIsProcessing() || this.VPollTimedOut()) {
        this.MStopPolling();
        return;
      }
      if (this.VPollBookingId !== VBooking.id) {
        this.MStartPolling(VBooking.id);
      }
    });
  }

  MReload(): void {
    this.VPolledBooking.set(null);
    this.VPollTimedOut.set(false);
    this.VBookingResource.reload();
  }

  MCheckStatusNow(): void {
    const VBooking = this.VBooking();
    if (!VBooking || this.VCheckingStatus()) {
      return;
    }
    this.VCheckingStatus.set(true);
    this.VBookingFacade
      .MGetById(VBooking.id)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VUpdated) => {
          this.VCheckingStatus.set(false);
          this.VPolledBooking.set(VUpdated);
          if (VUpdated.status === 'pending') {
            this.VPollTimedOut.set(false);
            this.MStartPolling(VUpdated.id);
          } else {
            this.MStopPolling();
          }
        },
        error: () => {
          this.VCheckingStatus.set(false);
        },
      });
  }

  MGoToMyBookings(): void {
    void this.VRouter.navigate(['/my-bookings']);
  }

  MExploreEvents(): void {
    void this.VRouter.navigate(['/']);
  }

  MGoToCheckout(): void {
    const VBooking = this.VBooking();
    if (VBooking) {
      void this.VRouter.navigate(['/bookings', VBooking.id, 'checkout']);
    }
  }

  MChooseSeatsAgain(): void {
    const VBooking = this.VBooking();
    if (VBooking) {
      void this.VRouter.navigate(['/events', VBooking.eventId]);
    }
  }

  private MStartPolling(VBookingId: string): void {
    this.MStopPolling();
    this.VPollBookingId = VBookingId;
    let VAttempts = 0;

    this.VPollSub = timer(VPollIntervalMs, VPollIntervalMs)
      .pipe(
        switchMap(() => {
          VAttempts++;
          if (VAttempts > VMaxPollAttempts) {
            this.VPollTimedOut.set(true);
            this.MStopPolling();
            return EMPTY;
          }
          return this.VBookingFacade.MGetById(VBookingId).pipe(catchError(() => EMPTY));
        }),
      )
      .subscribe((VUpdated) => {
        this.VPolledBooking.set(VUpdated);
        if (VUpdated.status !== 'pending') {
          this.MStopPolling();
        }
      });
  }

  private MStopPolling(): void {
    this.VPollSub?.unsubscribe();
    this.VPollSub = null;
    this.VPollBookingId = '';
  }
}
