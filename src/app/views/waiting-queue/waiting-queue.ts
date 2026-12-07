import { DatePipe } from '@angular/common';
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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { CButton } from '../../core/components/button/button';
import { FActionErrorMessage, FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IWaitingQueueStatus } from '../../core/interfaces/waiting-queue/waiting-queue-response';
import { CEventFacade } from '../../core/services/event-facade';
import { CToastService } from '../../core/services/toast-service';
import { CWaitingQueueFacade } from '../../core/services/waiting-queue-facade';
import { CBookingSteps } from '../../shared/components/booking-steps/booking-steps';

const VDefaultPollSeconds = 5;
const VMinProgressPercent = 6;

/**
 * Step 3 of the consumer flow ("Waiting Line"): holds the user's spot in the global virtual waiting queue,
 * polls `GET /api/waiting-queue/me` automatically, and forwards straight to seat selection once admitted.
 */
@Component({
  selector: 'app-waiting-queue',
  imports: [CBookingSteps, CButton, DatePipe, HlmSkeleton, RouterLink],
  templateUrl: './waiting-queue.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CWaitingQueue {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VQueue = inject(CWaitingQueueFacade);
  private readonly VToast = inject(CToastService);
  private readonly VRoute = inject(ActivatedRoute);
  private readonly VRouter = inject(Router);
  private readonly VTitle = inject(Title);
  private readonly VDestroyRef = inject(DestroyRef);

  private VPollHandle: ReturnType<typeof setTimeout> | null = null;
  private VDestroyed = false;

  protected readonly VEventId = toSignal(
    this.VRoute.paramMap.pipe(map((VParams) => VParams.get('id') ?? '')),
    { initialValue: this.VRoute.snapshot.paramMap.get('id') ?? '' },
  );
  protected readonly VSectionId = toSignal(
    this.VRoute.queryParamMap.pipe(map((VParams) => VParams.get('section'))),
    { initialValue: this.VRoute.snapshot.queryParamMap.get('section') },
  );

  protected readonly VEvent = rxResource({
    params: () => this.VEventId() || undefined,
    stream: ({ params }) => this.VEventFacade.MGet(params),
  });

  protected readonly VEventData = computed(() =>
    this.VEvent.hasValue() ? this.VEvent.value() : undefined,
  );
  protected readonly VEventLoadError = computed(() => {
    const VError = this.VEvent.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.EventNotFound) : '';
  });
  protected readonly VEventUnavailableReason = computed(() => {
    const VEvent = this.VEventData();
    if (!VEvent) {
      return '';
    }
    if (VEvent.status === 'cancelled') {
      return 'This event has been cancelled and tickets are no longer on sale.';
    }
    if (new Date(VEvent.startsAt).getTime() <= Date.now()) {
      return 'This event has already started. Ticket sales are closed.';
    }
    if (VEvent.status !== 'published') {
      return 'Ticket sales are not open for this event.';
    }
    return '';
  });

  protected readonly VQueueStatus = signal<IWaitingQueueStatus | null>(null);
  protected readonly VInitialPosition = signal<number | null>(null);
  protected readonly VLoading = signal(true);
  protected readonly VLeaving = signal(false);
  protected readonly VQueueError = signal('');

  protected readonly VPosition = computed(() => this.VQueueStatus()?.position ?? 0);
  protected readonly VAheadLabel = computed(() => {
    const VAhead = this.VQueueStatus()?.aheadOfYou ?? 0;
    if (VAhead <= 0) {
      return "You're next in line";
    }
    if (VAhead === 1) {
      return '1 person ahead of you';
    }
    return `${VAhead.toLocaleString('en-US')} people ahead of you`;
  });
  protected readonly VWaitingCountLabel = computed(() => {
    const VTotal = this.VQueueStatus()?.waitingCount ?? 0;
    return `${VTotal.toLocaleString('en-US')} waiting`;
  });
  protected readonly VProgressPercent = computed(() => {
    const VStatus = this.VQueueStatus();
    if (!VStatus || VStatus.position === null) {
      return VMinProgressPercent;
    }
    const VStart = Math.max(this.VInitialPosition() ?? VStatus.position, VStatus.waitingCount, 1);
    const VAhead = VStatus.aheadOfYou ?? Math.max(VStatus.position - 1, 0);
    const VRatio = ((VStart - VAhead) / VStart) * 100;
    return Math.min(100, Math.max(VMinProgressPercent, Math.round(VRatio)));
  });

  constructor() {
    this.VDestroyRef.onDestroy(() => {
      this.VDestroyed = true;
      this.MClearPollTimer();
    });

    effect(() => {
      const VEvent = this.VEventData();
      if (VEvent) {
        this.VTitle.setTitle(`Waiting Line · ${VEvent.name} · Ticketer`);
      }
    });

    effect(() => {
      if (this.VEventUnavailableReason()) {
        this.MClearPollTimer();
      }
    });

    this.MInitQueue();
  }

  MLeaveLine(): void {
    if (this.VLeaving()) {
      return;
    }
    this.MClearPollTimer();
    this.VLeaving.set(true);
    this.VQueue.MLeave().subscribe({
      next: () => {
        this.VLeaving.set(false);
        void this.VRouter.navigate(['/events', this.VEventId()]);
      },
      error: () => {
        this.VLeaving.set(false);
      },
    });
  }

  MRetry(): void {
    this.MClearPollTimer();
    this.VQueueError.set('');
    this.MJoinQueue();
  }

  private MInitQueue(): void {
    const VCached = this.VQueue.VStatus();
    if (VCached?.status === 'admitted' && this.VQueue.VHasValidPass()) {
      this.MGoToSeats();
      return;
    }
    if (VCached?.status === 'waiting') {
      this.MHandleStatus(VCached);
      return;
    }
    this.MJoinQueue();
  }

  private MJoinQueue(): void {
    this.VLoading.set(true);
    this.VQueueError.set('');
    this.VQueue.MJoin().subscribe({
      next: (VStatus) => this.MHandleStatus(VStatus),
      error: (VError: IAppError) => {
        this.VLoading.set(false);
        this.VQueueError.set(FActionErrorMessage(VError));
      },
    });
  }

  private MHandleStatus(VStatus: IWaitingQueueStatus): void {
    if (this.VDestroyed) {
      return;
    }
    this.VLoading.set(false);
    if (VStatus.status === 'admitted') {
      this.MClearPollTimer();
      this.MGoToSeats();
      return;
    }
    this.VQueueStatus.set(VStatus);
    if (this.VInitialPosition() === null && VStatus.position !== null) {
      this.VInitialPosition.set(VStatus.position);
    }
    this.MSchedulePoll(VStatus.pollAfterSeconds ?? VDefaultPollSeconds);
  }

  private MSchedulePoll(VSeconds: number): void {
    this.MClearPollTimer();
    if (this.VDestroyed || this.VEventUnavailableReason()) {
      return;
    }
    const VDelayMs = Math.max(1, VSeconds) * 1000;
    this.VPollHandle = setTimeout(() => {
      this.VPollHandle = null;
      this.MPollOnce();
    }, VDelayMs);
  }

  private MPollOnce(): void {
    if (this.VDestroyed || this.VLeaving()) {
      return;
    }
    this.VQueue.MRefreshStatus().subscribe({
      next: (VStatus) => this.MHandleStatus(VStatus),
      error: (VError: IAppError) => {
        if (this.VDestroyed) {
          return;
        }
        if (VError.code === 'NotInWaitingQueue') {
          this.VToast.MInfo('Your spot timed out. Rejoining the waiting line...');
          this.MJoinQueue();
          return;
        }
        this.VQueueError.set(FActionErrorMessage(VError));
      },
    });
  }

  private MGoToSeats(): void {
    const VSection = this.VSectionId();
    void this.VRouter.navigate(['/events', this.VEventId(), 'seats'], {
      queryParams: VSection ? { section: VSection } : {},
      replaceUrl: true,
    });
  }

  private MClearPollTimer(): void {
    if (this.VPollHandle !== null) {
      clearTimeout(this.VPollHandle);
      this.VPollHandle = null;
    }
  }
}
