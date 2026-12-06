import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

/** `danger` is for an action that can't be undone, such as confirming a delete. */
export type TButtonVariant = 'primary' | 'outline' | 'secondary' | 'danger';
export type TButtonSize = 'sm' | 'md' | 'lg' | 'xl';
export type TButtonRounded = 'md' | 'lg' | 'full';

const VBaseClasses =
  'inline-flex items-center justify-center gap-2 font-sans font-medium whitespace-nowrap ' +
  'cursor-pointer select-none transition-colors duration-150 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

const VVariantClasses: Record<TButtonVariant, string> = {
  primary: 'bg-primary text-surface enabled:hover:bg-primary-600',
  outline: 'bg-transparent text-primary border border-primary enabled:hover:bg-primary-100',
  secondary:
    'bg-surface text-ink border border-primary-200 enabled:hover:border-primary-300 enabled:hover:bg-primary-100',
  danger: 'bg-danger text-surface enabled:hover:bg-danger/85',
};

const VSizeClasses: Record<TButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-10 px-6 text-sm',
  lg: 'h-12 px-6 text-base',
  xl: 'h-13 px-7 text-base',
};

const VRoundedClasses: Record<TButtonRounded, string> = {
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  full: 'rounded-full',
};

@Component({
  selector: 'button[app-button]',
  templateUrl: './button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'VClasses()',
    '[disabled]': 'VDisabled() || VLoading()',
    '[attr.aria-busy]': 'VLoading() || null',
  },
})
export class CButton {
  readonly VVariant = input<TButtonVariant>('primary', { alias: 'variant' });
  readonly VSize = input<TButtonSize>('md', { alias: 'size' });
  readonly VRounded = input<TButtonRounded>('lg', { alias: 'rounded' });
  readonly VLoading = input(false, { alias: 'loading', transform: booleanAttribute });
  readonly VDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });

  protected readonly VClasses = computed(() =>
    [
      VBaseClasses,
      VVariantClasses[this.VVariant()],
      VSizeClasses[this.VSize()],
      VRoundedClasses[this.VRounded()],
    ].join(' '),
  );
}
