import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CBadge } from '../badge/badge';
import { CButton } from '../button/button';

@Component({
  selector: 'app-event-card',
  imports: [CBadge, CButton, DatePipe],
  templateUrl: './event-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventCard {
  readonly VName = input.required<string>({ alias: 'name' });
  readonly VCategory = input.required<string>({ alias: 'category' });
  readonly VStartsAt = input.required<string | Date>({ alias: 'startsAt' });
  readonly VVenue = input.required<string>({ alias: 'venue' });
  readonly VCity = input.required<string>({ alias: 'city' });
  readonly VImageUrl = input<string | null>(null, { alias: 'imageUrl' });
  readonly VOpen = output<void>({ alias: 'open' });

  MOnBook(VEvent: MouseEvent): void {
    VEvent.stopPropagation();
    this.VOpen.emit();
  }
}
