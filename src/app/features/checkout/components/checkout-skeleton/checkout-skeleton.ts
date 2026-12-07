import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the checkout page (hold timer header + reservation summary and payment columns). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-checkout-skeleton',
  templateUrl: './checkout-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCheckoutSkeleton {}
