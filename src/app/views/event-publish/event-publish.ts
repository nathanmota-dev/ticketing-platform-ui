import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CBadge } from '../../core/components/badge/badge';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CEventPublishSkeleton } from '../../features/event-publish/components/event-publish-skeleton/event-publish-skeleton';
import { CPublishChecklist } from '../../features/event-publish/components/publish-checklist/publish-checklist';
import { FCanPublish, FPublishChecks } from '../../features/event-publish/models/publish-check';
import { VEventStatusDisplay } from '../../features/my-events/models/event-status-display';
import { CEventSteps, TEventStep } from '../../shared/components/event-steps/event-steps';

/**
 * Step 3 of putting an event on sale (`/organizer/events/:id/publish`): the event and its tickets one last time,
 * what the API needs before publishing, and the Publish button. Only drafts: any other event goes to its page.
 */
@Component({
  selector: 'app-event-publish',
  imports: [
    CBackLink,
    CBadge,
    CButton,
    CCard,
    CEventPublishSkeleton,
    CEventSteps,
    CPublishChecklist,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    RouterLink,
  ],
  templateUrl: './event-publish.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventPublish {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VTicketFacade = inject(CTicketFacade);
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

  protected readonly VPublishing = signal(false);
  protected readonly VPublishError = signal('');

  protected readonly VLoadError = computed(() => {
    const VError = this.VEvent.error() ?? this.VTickets.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.EventNotFound) : '';
  });
  protected readonly VLoading = computed(
    () => !this.VLoadError() && (!this.VEvent.hasValue() || !this.VTickets.hasValue()),
  );
  protected readonly VChecks = computed(() => {
    const VEvent = this.VEventData();
    const VTickets = this.VTicketsData();
    return VEvent && VTickets ? FPublishChecks(VEvent, VTickets) : [];
  });
  protected readonly VCanPublish = computed(() => FCanPublish(this.VChecks()));
  protected readonly VSections = computed(() =>
    (this.VTicketsData()?.sections ?? []).map((VSection) => ({
      id: VSection.sectionId,
      name: VSection.name,
      batches: VSection.batches.length,
      tickets: VSection.ticketCount,
      openingPrice: VSection.batches[0]?.price ?? null,
    })),
  );

  protected readonly VPendingSteps = computed<TEventStep[]>(() =>
    this.VSections().some((VSection) => VSection.tickets > 0) ? [] : ['tickets'],
  );

  constructor() {
    // Already published or cancelled (another tab, the back button): its page says what can still be done.
    effect(() => {
      const VEvent = this.VEventData();
      if (VEvent && VEvent.status !== 'draft' && !this.VPublishing()) {
        void this.VRouter.navigate(['/organizer/events', VEvent.id], { replaceUrl: true });
      }
    });
  }

  MPublish(): void {
    if (this.VPublishing() || !this.VCanPublish()) {
      return;
    }
    this.VPublishing.set(true);
    this.VPublishError.set('');
    this.VEventFacade.MPublish(this.VEventId).subscribe({
      next: () => {
        void this.VRouter.navigate(['/organizer/events', this.VEventId]);
      },
      error: (VError: IAppError) => {
        this.VPublishing.set(false);
        this.VPublishError.set(VError.message);
        this.VTickets.reload();
        this.VEvent.reload();
      },
    });
  }

  MKeepDraft(): void {
    void this.VRouter.navigateByUrl('/organizer/events');
  }

  MReload(): void {
    this.VEvent.reload();
    this.VTickets.reload();
  }
}
