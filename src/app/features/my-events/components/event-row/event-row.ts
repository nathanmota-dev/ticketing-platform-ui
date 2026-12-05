import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CBadge } from '../../../../core/components/badge/badge';
import { CButton } from '../../../../core/components/button/button';
import { IEventSummary } from '../../../../core/interfaces/event/event-summary';
import { VEventStatusDisplay } from '../../models/event-status-display';

/** One event in the organizer's list: flyer, when and where, status, and the action that opens it. */
@Component({
  selector: 'app-event-row',
  imports: [CBadge, CButton, DatePipe],
  templateUrl: './event-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventRow {
  readonly VEvent = input.required<IEventSummary>({ alias: 'event' });
  readonly VOpen = output<void>({ alias: 'open' });

  protected readonly VDisplay = computed(() => VEventStatusDisplay[this.VEvent().status]);
  protected readonly VIsCancelled = computed(() => this.VEvent().status === 'cancelled');
}
