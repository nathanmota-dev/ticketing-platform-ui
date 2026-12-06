import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { CPagination } from '../../core/components/pagination/pagination';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { TEventStatus } from '../../core/interfaces/event/event-status';
import { CEventFacade } from '../../core/services/event-facade';
import { CEventRow } from '../../features/my-events/components/event-row/event-row';
import { VEventStatusFilters } from '../../features/my-events/models/event-status-display';

const VPageSize = 20;

/** The organizer's events in any status (every event for an admin), with a status filter. */
@Component({
  selector: 'app-my-events',
  imports: [CButton, CEventRow, CPagination],
  templateUrl: './my-events.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CMyEvents {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VRouter = inject(Router);

  protected readonly VPageSize = VPageSize;
  protected readonly VFilters = VEventStatusFilters;

  protected readonly VStatus = signal<TEventStatus | null>(null);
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
  }

  MNewEvent(): void {
    void this.VRouter.navigate(['/organizer/events/new']);
  }

  MOpen(VId: string): void {
    void this.VRouter.navigate(['/organizer/events', VId, 'edit']);
  }
}
