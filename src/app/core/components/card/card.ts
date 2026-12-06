import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** White bordered card with a title, used by the sections of the organizer forms and their summaries. */
@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCard {
  readonly VTitle = input.required<string>({ alias: 'title' });
  readonly VTitleId = input<string | undefined>(undefined, { alias: 'titleId' });
}
