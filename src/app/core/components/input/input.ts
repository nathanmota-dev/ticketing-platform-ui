import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { HlmInputGroupButton } from '@spartan-ng/helm/input-group';

/**
 * `plain` and `outlined` keep the label inside the box. `form` (auth pages) and `field` (the smaller box of
 * the organizer forms) put it above and show `error` below.
 */
export type TInputVariant = 'plain' | 'outlined' | 'form' | 'field';

let VNextInputId = 0;

@Component({
  selector: 'app-input',
  imports: [HlmInputGroupButton, NgIcon],
  viewProviders: [provideIcons({ lucideX })],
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
  /** Error shown below the box (`form`, `field`, and `outlined` variants). Empty means valid. */
  readonly VError = input('', { alias: 'error' });
  readonly VBlurred = output<void>({ alias: 'blurred' });

  private readonly VInputElement = viewChild<ElementRef<HTMLInputElement>>('VInputRef');

  protected readonly VErrorId = computed(() => `${this.VInputId()}-error`);
  protected readonly VLabelAbove = computed(
    () => this.VVariant() === 'form' || this.VVariant() === 'field',
  );
  protected readonly VShowError = computed(() => this.VVariant() !== 'plain' && Boolean(this.VError()));
  protected readonly VShowClear = computed(
    () => this.VType() === 'search' && this.VValue().length > 0,
  );

  MOnInput(VEvent: Event): void {
    this.VValue.set((VEvent.target as HTMLInputElement).value);
  }

  MFocusInput(VEvent: MouseEvent): void {
    const VTarget = VEvent.target as HTMLElement | null;
    if (VTarget?.closest('button, a')) {
      return;
    }
    this.VInputElement()?.nativeElement.focus();
  }

  MClear(VEvent: MouseEvent): void {
    VEvent.preventDefault();
    VEvent.stopPropagation();
    this.VValue.set('');
    this.VInputElement()?.nativeElement.focus();
  }

  MOnBlur(): void {
    this.VBlurred.emit();
  }
}
