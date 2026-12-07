import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CButton } from '../../../../core/components/button/button';
import { ISectionOffer } from '../../models/section-offer';

/** One ticket-stub section card in the public event page ("Choose Your Section"). */
@Component({
  selector: 'app-section-card',
  imports: [CButton, CurrencyPipe],
  templateUrl: './section-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSectionCard {
  readonly VOffer = input.required<ISectionOffer>({ alias: 'offer' });
  readonly VSelect = output<ISectionOffer>({ alias: 'select' });

  MOnSelect(): void {
    if (!this.VOffer().disabled) {
      this.VSelect.emit(this.VOffer());
    }
  }
}
