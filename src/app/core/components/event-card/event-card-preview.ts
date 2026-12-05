import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CEventCard } from './event-card';

@Component({
  selector: 'app-event-card-preview',
  imports: [CEventCard],
  templateUrl: './event-card-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventCardPreview {
  readonly VName = input('', { alias: 'name' });
  readonly VCategory = input('', { alias: 'category' });
  readonly VStartsAt = input('', { alias: 'startsAt' });
  readonly VVenue = input('', { alias: 'venue' });
  readonly VCity = input('', { alias: 'city' });
  readonly VPrice = input<number | null>(null, { alias: 'price' });
  readonly VImageUrl = input<string | null>(null, { alias: 'imageUrl' });
}
