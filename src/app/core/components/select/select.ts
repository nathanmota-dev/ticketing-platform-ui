import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { BrnOverlayState } from '@spartan-ng/brain/overlay';
import { HlmSelectImports } from '@spartan-ng/helm/select';

export interface ISelectOption {
  value: string;
  label: string;
}

/** `chip`: the small control with a prefix (sort, filters). `field`: a form field with the label above and `error` below. */
export type TSelectVariant = 'chip' | 'field';

let VNextSelectId = 0;

@Component({
  selector: 'app-select',
  imports: [HlmSelectImports],
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSelect {
  readonly VValue = model('', { alias: 'value' });
  readonly VOptions = input.required<ISelectOption[]>({ alias: 'options' });
  readonly VVariant = input<TSelectVariant>('chip', { alias: 'variant' });
  readonly VPrefix = input('', { alias: 'prefix' });
  readonly VPlaceholder = input('', { alias: 'placeholder' });
  readonly VAriaLabel = input('', { alias: 'ariaLabel' });
  readonly VLabel = input('', { alias: 'label' });
  readonly VSelectId = input(`app-select-${++VNextSelectId}`, { alias: 'selectId' });
  readonly VRequired = input(false, { alias: 'required', transform: booleanAttribute });
  readonly VDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });
  /** Error shown below the `field` box. Empty means valid. */
  readonly VError = input('', { alias: 'error' });
  readonly VBlurred = output<void>({ alias: 'blurred' });

  protected readonly VOpen = signal(false);
  protected readonly VErrorId = computed(() => `${this.VSelectId()}-error`);
  protected readonly VPlaceholderText = computed(
    () => this.VPlaceholder() || this.VOptions().find((VOption) => VOption.value === '')?.label || '',
  );
  protected readonly VSelectableOptions = computed(() =>
    this.VOptions().filter((VOption) => VOption.value !== ''),
  );
  protected readonly VItemToString = computed(() => {
    const VLabels = new Map(this.VOptions().map((VOption) => [VOption.value, VOption.label]));
    return (VValue: string) => VLabels.get(VValue) ?? VValue;
  });

  MOnValueChange(VValue: string | null | undefined): void {
    this.VValue.set(VValue ?? '');
  }

  MOnStateChange(VState: BrnOverlayState): void {
    const VWasOpen = this.VOpen();
    this.VOpen.set(VState === 'open');
    if (VWasOpen && VState === 'closed') {
      this.VBlurred.emit();
    }
  }

  MOnBlur(): void {
    if (!this.VOpen()) {
      this.VBlurred.emit();
    }
  }
}
