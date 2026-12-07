import { CurrencyPipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, map, Observable, of } from 'rxjs';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { FActionErrorMessage, FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEventTickets } from '../../core/interfaces/ticket/event-tickets';
import { ITicketBatchRequest } from '../../core/interfaces/ticket/ticket-batch-request';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CEventTicketsSkeleton } from '../../features/event-tickets/components/event-tickets-skeleton/event-tickets-skeleton';
import { CSectionBatches } from '../../features/event-tickets/components/section-batches/section-batches';
import { FPlacesLeft } from '../../features/event-tickets/models/batch-draft';
import { CEventSteps } from '../../shared/components/event-steps/event-steps';

/** Free rows of a section, and the ticket count it had when they loaded. */
interface IFreeRows {
  ticketCount: number;
  rows: string[];
}

/**
 * Step 2 of putting an event on sale (`/organizer/events/:id/tickets`): each section of the venue gets its batches,
 * one at a time, with rising prices. Published events can still get new batches until they start; cancelled and
 * started events open read only.
 */
@Component({
  selector: 'app-event-tickets',
  imports: [
    CBackLink,
    CButton,
    CCard,
    CEventSteps,
    CEventTicketsSkeleton,
    CSectionBatches,
    CurrencyPipe,
    DecimalPipe,
  ],
  templateUrl: './event-tickets.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventTickets {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VTicketFacade = inject(CTicketFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);

  protected readonly VEventId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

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
  /** Rows still without tickets of the seated sections with places left. Loads again with the availability. */
  protected readonly VFreeRows = rxResource({
    params: () => this.VTicketsData(),
    stream: ({ params }) => this.MLoadFreeRows(params),
  });

  /**
   * The free rows of each section, kept while they load again so the other sections' forms stay as typed.
   * A section whose ticket count changed since its rows loaded has none until the new ones arrive.
   */
  private readonly VKnownRows = linkedSignal<
    Record<string, IFreeRows> | undefined,
    Record<string, IFreeRows>
  >({
    source: () => (this.VFreeRows.hasValue() ? this.VFreeRows.value() : undefined),
    computation: (VLoaded, VPrevious) => VLoaded ?? VPrevious?.value ?? {},
  });
  protected readonly VSections = computed(() =>
    (this.VTicketsData()?.sections ?? []).map((VSection) => {
      const VKnown = this.VKnownRows()[VSection.sectionId];
      return {
        tickets: VSection,
        freeRows: VKnown?.ticketCount === VSection.ticketCount ? VKnown.rows : null,
      };
    }),
  );

  protected readonly VAddingSection = signal<string | null>(null);
  protected readonly VAddErrors = signal<Record<string, string>>({});

  protected readonly VLoadError = computed(() => {
    const VError = this.VEvent.error() ?? this.VTickets.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.EventNotFound) : '';
  });
  protected readonly VLoading = computed(
    () => !this.VLoadError() && (!this.VEvent.hasValue() || !this.VTickets.hasValue()),
  );
  protected readonly VIsDraft = computed(() => this.VEventData()?.status === 'draft');
  /** Anyone can read a published event by its URL, but only its organizer or an admin can change it. */
  private readonly VCanManage = computed(
    () =>
      this.VAuth.MHasRole('admin') ||
      this.VEventData()?.organizerId === this.VAuth.VCurrentUser()?.id,
  );
  protected readonly VReadOnlyReason = computed(() => {
    const VEvent = this.VEventData();
    if (!VEvent) return '';
    if (!this.VCanManage()) {
      return 'Only the organizer who created this event, or an admin, can add tickets.';
    }
    if (VEvent.status === 'cancelled')
      return 'This event was cancelled, so it gets no new tickets.';
    if (new Date(VEvent.startsAt).getTime() <= Date.now()) {
      return 'This event has already started, so it gets no new tickets.';
    }
    return '';
  });
  protected readonly VBackLink = computed(() =>
    this.VIsDraft() ? '/organizer/events' : `/organizer/events/${this.VEventId}`,
  );
  protected readonly VSummary = computed(() => {
    const VSections = this.VTicketsData()?.sections ?? [];
    return {
      sections: VSections.map((VSection) => ({
        id: VSection.sectionId,
        name: VSection.name,
        batches: VSection.batches.length,
        tickets: VSection.ticketCount,
        capacity: VSection.capacity,
      })),
      total: VSections.reduce((VSum, VSection) => VSum + VSection.ticketCount, 0),
      gross: VSections.reduce(
        (VSum, VSection) =>
          VSum +
          VSection.batches.reduce(
            (VBatchSum, VBatch) => VBatchSum + VBatch.price * VBatch.quantity,
            0,
          ),
        0,
      ),
    };
  });

  MAdd(VRequest: ITicketBatchRequest): void {
    if (this.VAddingSection() !== null) {
      return;
    }
    const VSectionId = VRequest.sectionId;
    this.VAddingSection.set(VSectionId);
    this.MSetAddError(VSectionId, '');
    this.VTicketFacade.MAddBatch(this.VEventId, VRequest).subscribe({
      next: () => {
        this.VAddingSection.set(null);
        this.VTickets.reload();
      },
      error: (VError: IAppError) => {
        this.VAddingSection.set(null);
        this.MSetAddError(VSectionId, FActionErrorMessage(VError));
        // Someone else may have taken the places meanwhile: show what's left.
        if (VError.code === 'SectionCapacityExceeded' || VError.code === 'Conflict') {
          this.VTickets.reload();
        }
      },
    });
  }

  MContinue(): void {
    const VPath = this.VIsDraft() ? ['publish'] : [];
    void this.VRouter.navigate(['/organizer/events', this.VEventId, ...VPath]);
  }

  MBackToDetails(): void {
    void this.VRouter.navigate(['/organizer/events', this.VEventId, 'edit']);
  }

  MReload(): void {
    this.VEvent.reload();
    this.VTickets.reload();
  }

  private MSetAddError(VSectionId: string, VMessage: string): void {
    this.VAddErrors.update((VErrors) => ({ ...VErrors, [VSectionId]: VMessage }));
  }

  private MLoadFreeRows(VTickets: IEventTickets): Observable<Record<string, IFreeRows>> {
    const VSeated = VTickets.sections.filter(
      (VSection) => VSection.type === 'seated' && FPlacesLeft(VSection) > 0,
    );
    if (VSeated.length === 0) {
      return of({});
    }
    return forkJoin(
      VSeated.map((VSection) =>
        this.VTicketFacade.MGetFreeRows(this.VEventId, VSection.sectionId).pipe(
          map(
            (VRows) =>
              [VSection.sectionId, { ticketCount: VSection.ticketCount, rows: VRows }] as const,
          ),
        ),
      ),
    ).pipe(map((VEntries) => Object.fromEntries(VEntries)));
  }
}
