import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface ISelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-select',
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSelect {
  readonly VValue = model('', { alias: 'value' });
  readonly VOptions = input.required<ISelectOption[]>({ alias: 'options' });
  readonly VPrefix = input('', { alias: 'prefix' });
  readonly VAriaLabel = input('', { alias: 'ariaLabel' });

  MOnChange(VEvent: Event): void {
    this.VValue.set((VEvent.target as HTMLSelectElement).value);
  }
}
