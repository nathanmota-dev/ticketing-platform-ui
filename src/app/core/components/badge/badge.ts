import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * `primary` for categories and drafts, `glass` over images, `success` for published/confirmed,
 * `warning` for pending bookings, `danger` for cancelled, `outline` for a neutral state.
 */
export type TBadgeVariant = 'primary' | 'glass' | 'success' | 'warning' | 'danger' | 'outline';

const VBaseClasses = 'inline-flex items-center rounded-full font-sans whitespace-nowrap';

const VVariantClasses: Record<TBadgeVariant, string> = {
  primary: 'h-6 bg-primary-100 px-2.5 text-xs font-semibold text-primary',
  glass: 'h-7 border border-white/30 bg-white/15 px-3 text-[13px] font-medium text-white',
  success: 'h-6 bg-success-100 px-2.5 text-xs font-semibold text-success',
  warning: 'h-6 bg-warning-100 px-2.5 text-xs font-semibold text-warning',
  danger: 'h-6 bg-danger-100 px-2.5 text-xs font-semibold text-danger',
  outline: 'h-6 border border-line bg-surface px-2.5 text-xs font-semibold text-muted-foreground',
};

@Component({
  selector: 'app-badge',
  templateUrl: './badge.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'VClasses()' },
})
export class CBadge {
  readonly VLabel = input.required<string>({ alias: 'label' });
  readonly VVariant = input<TBadgeVariant>('primary', { alias: 'variant' });

  protected readonly VClasses = computed(
    () => `${VBaseClasses} ${VVariantClasses[this.VVariant()]}`,
  );
}
