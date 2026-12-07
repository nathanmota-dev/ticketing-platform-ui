import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';

export interface ISelectOption {
  value: string;
  label: string;
}

/** `chip`: the small control with a prefix (sort, filters). `field`: a form field with the label above and `error` below. */
export type TSelectVariant = 'chip' | 'field';

let VNextSelectId = 0;

@Component({
  selector: 'app-select',
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSelect {
  readonly VValue = model('', { alias: 'value' });
  readonly VOptions = input.required<ISelectOption[]>({ alias: 'options' });
  readonly VVariant = input<TSelectVariant>('chip', { alias: 'variant' });
  readonly VPrefix = input('', { alias: 'prefix' });
  readonly VAriaLabel = input('', { alias: 'ariaLabel' });
  readonly VLabel = input('', { alias: 'label' });
  readonly VSelectId = input(`app-select-${++VNextSelectId}`, { alias: 'selectId' });
  readonly VRequired = input(false, { alias: 'required', transform: booleanAttribute });
  /** Error shown below the `field` box. Empty means valid. */
  readonly VError = input('', { alias: 'error' });
  readonly VBlurred = output<void>({ alias: 'blurred' });

  protected readonly VErrorId = computed(() => `${this.VSelectId()}-error`);

  MOnChange(VEvent: Event): void {
    this.VValue.set((VEvent.target as HTMLSelectElement).value);
  }

  MOnBlur(): void {
    this.VBlurred.emit();
  }
}
