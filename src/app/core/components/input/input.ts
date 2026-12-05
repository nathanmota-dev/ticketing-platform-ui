import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

/** `plain` and `outlined` keep the label inside the box; `form` puts it above and shows `error` below. */
export type TInputVariant = 'plain' | 'outlined' | 'form';

let VNextInputId = 0;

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
  readonly VInputId = input(`app-input-${++VNextInputId}`, { alias: 'inputId' });
  readonly VAutocomplete = input<string | undefined>(undefined, { alias: 'autocomplete' });
  readonly VRequired = input(false, { alias: 'required', transform: booleanAttribute });
  /** Error shown below the box (`form` variant). Empty means valid. */
  readonly VError = input('', { alias: 'error' });

  protected readonly VErrorId = computed(() => `${this.VInputId()}-error`);

  MOnInput(VEvent: Event): void {
    this.VValue.set((VEvent.target as HTMLInputElement).value);
  }
}
