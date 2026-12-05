import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CInput, TInputVariant } from './input';

export type TInputPreviewIcon = 'search' | 'map-pin' | 'calendar' | 'mail' | 'lock';

@Component({
  selector: 'app-input-preview',
  imports: [CInput],
  templateUrl: './input-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CInputPreview {
  readonly VLabel = input('', { alias: 'label' });
  readonly VPlaceholder = input('', { alias: 'placeholder' });
  readonly VType = input('text', { alias: 'type' });
  readonly VVariant = input<TInputVariant>('outlined', { alias: 'variant' });
  readonly VIcon = input<TInputPreviewIcon>('search', { alias: 'icon' });
  readonly VSubmit = input(false, { alias: 'submit' });
  readonly VError = input('', { alias: 'error' });
}
