import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type TBadgeVariant = 'primary' | 'glass';

@Component({
  selector: 'app-badge',
  templateUrl: './badge.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CBadge {
  readonly VLabel = input.required<string>({ alias: 'label' });
  readonly VVariant = input<TBadgeVariant>('primary', { alias: 'variant' });
}
