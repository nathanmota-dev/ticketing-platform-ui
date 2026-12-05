import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CBadge } from '../../../../core/components/badge/badge';
import { IVenueSummary } from '../../../../core/interfaces/venue/venue-summary';

/** One venue in the grid. A venue the user can't change shows as read only and opens for viewing. */
@Component({
  selector: 'app-venue-card',
  imports: [CBadge, DecimalPipe],
  templateUrl: './venue-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CVenueCard {
  readonly VVenue = input.required<IVenueSummary>({ alias: 'venue' });
  readonly VEditable = input(true, { alias: 'editable' });
  readonly VOpen = output<void>({ alias: 'open' });
}
