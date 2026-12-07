import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { CListSkeleton } from '../../core/components/list-skeleton/list-skeleton';
import { CPagination } from '../../core/components/pagination/pagination';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { TEventStatus, VEventStatuses } from '../../core/interfaces/event/event-status';
import { IEventSummary } from '../../core/interfaces/event/event-summary';
import { CEventFacade } from '../../core/services/event-facade';
import { CEventRow } from '../../features/my-events/components/event-row/event-row';
import { VEventStatusFilters } from '../../features/my-events/models/event-status-display';

const VPageSize = 20;

/**
 * The events the logged-in user created, in any status, with a status filter. An admin sees only their own too.
 * The filter lives in the URL (`?status=draft`), so a reload or a shared link keeps it.
 */
@Component({
  selector: 'app-my-events',
  imports: [CButton, CEventRow, CListSkeleton, CPagination],
  templateUrl: './my-events.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CMyEvents {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VRouter = inject(Router);
  private readonly VRoute = inject(ActivatedRoute);

  protected readonly VPageSize = VPageSize;
  protected readonly VFilters = VEventStatusFilters;

  protected readonly VStatus = signal<TEventStatus | null>(
    FParseStatus(this.VRoute.snapshot.queryParamMap.get('status')),
  );
  protected readonly VPage = signal(1);

  protected readonly VEvents = rxResource({
    params: () => ({ status: this.VStatus(), page: this.VPage() }),
    stream: ({ params }) =>
      this.VEventFacade.MListMine({
        status: params.status,
        page: params.page,
        pageSize: VPageSize,
      }),
  });
  protected readonly VError = computed(() =>
    this.VEvents.error() ? FResourceError(this.VEvents.error()).message : '',
  );

  MSelectStatus(VStatus: TEventStatus | null): void {
    this.VStatus.set(VStatus);
    this.VPage.set(1);
    void this.VRouter.navigate([], {
      relativeTo: this.VRoute,
      queryParams: { status: VStatus },
      replaceUrl: true,
    });
  }

  MNewEvent(): void {
    void this.VRouter.navigate(['/organizer/events/new']);
  }

  /** A draft goes on with its setup; a published or cancelled event opens its page. */
  MOpen(VEvent: IEventSummary): void {
    const VPath = VEvent.status === 'draft' ? [VEvent.id, 'edit'] : [VEvent.id];
    void this.VRouter.navigate(['/organizer/events', ...VPath]);
  }
}

/** The status in the URL, or `null` (all events) when it is missing or not a status. */
function FParseStatus(VValue: string | null): TEventStatus | null {
  return (Object.values(VEventStatuses) as string[]).includes(VValue ?? '')
    ? (VValue as TEventStatus)
    : null;
}
