import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export type TInputVariant = 'plain' | 'outlined';

@Component({
  selector: 'app-input',
  templateUrl: './input.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CInput {
  readonly VValue = model('', { alias: 'value' });
  readonly VLabel = input('', { alias: 'label' });
  readonly VPlaceholder = input('', { alias: 'placeholder' });
  readonly VType = input('text', { alias: 'type' });
  readonly VName = input<string | undefined>(undefined, { alias: 'name' });
  readonly VVariant = input<TInputVariant>('outlined', { alias: 'variant' });

  MOnInput(VEvent: Event): void {
    this.VValue.set((VEvent.target as HTMLInputElement).value);
  }
}
