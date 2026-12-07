import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CButton } from '../../../../core/components/button/button';

export type TCheckoutPaymentMethod = 'card' | 'pix';

/**
 * UI-only payment form column of the Checkout page (Credit Card / Pix switcher, card inputs,
 * privacy policy checkbox, and Pay CTA). Payment submission and Stripe integration are deferred to Part 2.
 */
@Component({
  selector: 'app-payment-details-card',
  imports: [CButton, CurrencyPipe],
  templateUrl: './payment-details-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CPaymentDetailsCard {
  readonly VTotalAmount = input.required<number>({ alias: 'totalAmount' });
  readonly VDisabled = input(false, { alias: 'disabled' });
  readonly VPayAttempt = output<void>({ alias: 'payAttempt' });

  protected readonly VMethod = signal<TCheckoutPaymentMethod>('card');
  protected readonly VAgreed = signal(false);

  MSelectMethod(VMethod: TCheckoutPaymentMethod): void {
    this.VMethod.set(VMethod);
  }

  MToggleAgreed(VEvent: Event): void {
    this.VAgreed.set((VEvent.target as HTMLInputElement).checked);
  }

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VDisabled() || !this.VAgreed()) {
      return;
    }
    this.VPayAttempt.emit();
  }
}
