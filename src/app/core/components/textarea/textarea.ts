import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';

let VNextTextareaId = 0;

/** Multi-line form field with the label above and `error` below, matching the `field` input. */
@Component({
  selector: 'app-textarea',
  templateUrl: './textarea.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CTextarea {
  readonly VValue = model('', { alias: 'value' });
  readonly VLabel = input.required<string>({ alias: 'label' });
  readonly VPlaceholder = input('', { alias: 'placeholder' });
  readonly VTextareaId = input(`app-textarea-${++VNextTextareaId}`, { alias: 'textareaId' });
  readonly VRows = input(4, { alias: 'rows' });
  readonly VMaxLength = input<number | null>(null, { alias: 'maxLength' });
  readonly VRequired = input(false, { alias: 'required', transform: booleanAttribute });
  /** Error shown below the box. Empty means valid. */
  readonly VError = input('', { alias: 'error' });
  readonly VBlurred = output<void>({ alias: 'blurred' });

  protected readonly VErrorId = computed(() => `${this.VTextareaId()}-error`);

  MOnInput(VEvent: Event): void {
    this.VValue.set((VEvent.target as HTMLTextAreaElement).value);
  }

  MOnBlur(): void {
    this.VBlurred.emit();
  }
}
