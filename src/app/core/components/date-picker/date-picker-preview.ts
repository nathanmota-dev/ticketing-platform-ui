import { booleanAttribute, ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { CDatePicker, TDatePickerVariant } from './date-picker';

@Component({
  selector: 'app-date-picker-preview',
  imports: [CDatePicker],
  templateUrl: './date-picker-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CDatePickerPreview {
  readonly VInitialValue = input('', { alias: 'value' });
  readonly VLabel = input('', { alias: 'label' });
  readonly VPlaceholder = input('', { alias: 'placeholder' });
  readonly VVariant = input<TDatePickerVariant>('field', { alias: 'variant' });
  readonly VWithTime = input(false, { alias: 'withTime', transform: booleanAttribute });
  readonly VRequired = input(false, { alias: 'required', transform: booleanAttribute });
  readonly VDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly VError = input('', { alias: 'error' });

  protected readonly VValue = linkedSignal(() => this.VInitialValue());
}
