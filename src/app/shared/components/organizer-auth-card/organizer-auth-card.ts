import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The card of the organizer login and register: a concert photo on the left and the projected form on the right. */
@Component({
  selector: 'app-organizer-auth-card',
  templateUrl: './organizer-auth-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class COrganizerAuthCard {
  readonly VTitle = input.required<string>({ alias: 'title' });
  readonly VSubtitle = input.required<string>({ alias: 'subtitle' });
}
