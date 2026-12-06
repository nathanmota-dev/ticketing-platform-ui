import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CBadge, TBadgeVariant } from '../../../../core/components/badge/badge';

/** How the event will look in the public list, updated as the form changes. */
@Component({
  selector: 'app-listing-preview',
  imports: [CBadge, DatePipe],
  templateUrl: './listing-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CListingPreview {
  readonly VName = input('', { alias: 'name' });
  readonly VStartsAt = input<string | null>(null, { alias: 'startsAt' });
  readonly VVenue = input('', { alias: 'venue' });
  readonly VImageUrl = input<string | null>(null, { alias: 'imageUrl' });
  readonly VStatusLabel = input('Draft', { alias: 'statusLabel' });
  readonly VStatusVariant = input<TBadgeVariant>('primary', { alias: 'statusVariant' });
}
