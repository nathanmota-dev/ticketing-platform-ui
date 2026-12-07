import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type TBookingStep = 'section' | 'seat' | 'checkout' | 'ticket';

export interface IBookingStepItem {
  step: TBookingStep;
  label: string;
}

export const VBookingSteps: IBookingStepItem[] = [
  { step: 'section', label: 'Choose Section' },
  { step: 'seat', label: 'Choose Seat' },
  { step: 'checkout', label: 'Checkout' },
  { step: 'ticket', label: 'Get Ticket' },
];

/** The 4-step consumer booking progress bar shown at the top of the event, queue, seat, and checkout flow. */
@Component({
  selector: 'app-booking-steps',
  templateUrl: './booking-steps.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CBookingSteps {
  readonly VCurrent = input<TBookingStep>('section', { alias: 'current' });

  protected readonly VSteps = VBookingSteps;
  protected readonly VCurrentIndex = computed(() =>
    VBookingSteps.findIndex((VItem) => VItem.step === this.VCurrent()),
  );
}
