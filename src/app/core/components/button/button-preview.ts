import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CButton, TButtonRounded, TButtonSize, TButtonVariant } from './button';

export type TButtonPreviewIcon = 'none' | 'user' | 'arrow-right';

@Component({
  selector: 'app-button-preview',
  imports: [CButton],
  templateUrl: './button-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CButtonPreview {
  readonly VLabel = input('Button', { alias: 'label' });
  readonly VVariant = input<TButtonVariant>('primary', { alias: 'variant' });
  readonly VSize = input<TButtonSize>('md', { alias: 'size' });
  readonly VRounded = input<TButtonRounded>('lg', { alias: 'rounded' });
  readonly VIcon = input<TButtonPreviewIcon>('none', { alias: 'icon' });
  readonly VLoading = input(false, { alias: 'loading', transform: booleanAttribute });
  readonly VDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });
}
