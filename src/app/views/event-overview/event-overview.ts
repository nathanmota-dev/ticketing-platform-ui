import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CBadge } from '../../core/components/badge/badge';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CEventOverviewSkeleton } from '../../features/event-overview/components/event-overview-skeleton/event-overview-skeleton';
import {
  FBatchChips,
  FSectionSales,
  FTicketTotals,
} from '../../features/event-overview/models/section-sales';
import { VEventStatusDisplay } from '../../features/my-events/models/event-status-display';
import { CConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';

/**
 * The page of one event for its organizer (`/organizer/events/:id`), reached by "Manage" or "View" in My Events:
 * its tickets per section and batch, and the actions its status still allows (edit, add batches, cancel).
 */
@Component({
  selector: 'app-event-overview',
  imports: [
    CBackLink,
    CBadge,
    CButton,
    CCard,
    CConfirmDialog,
    CEventOverviewSkeleton,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    RouterLink,
  ],
  templateUrl: './event-overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventOverview {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VTicketFacade = inject(CTicketFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);

  protected readonly VEventId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  protected readonly VStatusDisplay = VEventStatusDisplay;

  protected readonly VEvent = rxResource({
    stream: () => this.VEventFacade.MGet(this.VEventId),
  });
  protected readonly VTickets = rxResource({
    stream: () => this.VTicketFacade.MGetAvailability(this.VEventId),
  });
  /** `value()` throws when the load failed, so everything reads the event and its tickets from these. */
  protected readonly VEventData = computed(() =>
    this.VEvent.hasValue() ? this.VEvent.value() : undefined,
  );
  protected readonly VTicketsData = computed(() =>
    this.VTickets.hasValue() ? this.VTickets.value() : undefined,
  );

  protected readonly VAskCancel = signal(false);
  protected readonly VCancelling = signal(false);
  protected readonly VCancelError = signal('');

  protected readonly VLoadError = computed(() => {
    const VError = this.VEvent.error() ?? this.VTickets.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.EventNotFound) : '';
  });
  protected readonly VLoading = computed(
    () => !this.VLoadError() && (!this.VEvent.hasValue() || !this.VTickets.hasValue()),
  );
  /** Anyone can read a published event by its URL, but only its organizer or an admin can change it. */
  protected readonly VCanManage = computed(
    () =>
      this.VAuth.MHasRole('admin') ||
      this.VEventData()?.organizerId === this.VAuth.VCurrentUser()?.id,
  );
  protected readonly VIsCancelled = computed(() => this.VEventData()?.status === 'cancelled');
  protected readonly VIsPublished = computed(() => this.VEventData()?.status === 'published');
  protected readonly VHasStarted = computed(() => {
    const VStartsAt = this.VEventData()?.startsAt;
    return VStartsAt ? new Date(VStartsAt).getTime() <= Date.now() : false;
  });
  protected readonly VTotals = computed(() => {
    const VTickets = this.VTicketsData();
    return VTickets ? FTicketTotals(VTickets) : null;
  });
  protected readonly VSales = computed(() => {
    const VTickets = this.VTicketsData();
    return VTickets ? FSectionSales(VTickets, this.VIsPublished()) : [];
  });
  protected readonly VChips = computed(() => {
    const VTickets = this.VTicketsData();
    return VTickets ? FBatchChips(VTickets, this.VIsPublished()) : [];
  });
  protected readonly VCancelMessage = computed(() =>
    this.VEventData()?.status === 'published'
      ? 'Buyers can no longer get tickets, and the event can’t be published again. This cannot be undone.'
      : 'The draft can’t be published anymore. This cannot be undone.',
  );

  MEdit(): void {
    void this.VRouter.navigate(['/organizer/events', this.VEventId, 'edit']);
  }

  MAskCancel(): void {
    this.VCancelError.set('');
    this.VAskCancel.set(true);
  }

  MCloseCancel(): void {
    this.VAskCancel.set(false);
  }

  MConfirmCancel(): void {
    if (this.VCancelling()) {
      return;
    }
    this.VCancelling.set(true);
    this.VCancelError.set('');
    this.VEventFacade.MCancel(this.VEventId).subscribe({
      next: (VEvent) => {
        this.VCancelling.set(false);
        this.VAskCancel.set(false);
        this.VEvent.set(VEvent);
        this.VTickets.reload();
      },
      error: (VError: IAppError) => {
        this.VCancelling.set(false);
        this.VCancelError.set(VError.message);
      },
    });
  }

  MReload(): void {
    this.VEvent.reload();
    this.VTickets.reload();
  }
}
