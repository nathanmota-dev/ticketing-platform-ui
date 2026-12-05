import { ChangeDetectionStrategy, Component, output } from '@angular/core';

/** Last tile of the venue grid, a shortcut to create a venue. */
@Component({
  selector: 'app-add-venue-card',
  templateUrl: './add-venue-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CAddVenueCard {
  readonly VAdd = output<void>({ alias: 'add' });
}
