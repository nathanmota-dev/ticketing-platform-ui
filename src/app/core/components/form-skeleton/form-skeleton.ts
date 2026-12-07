import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Two-column loading skeleton for form pages: main bordered cards on the left and an action sidebar on the right. */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-form-skeleton',
  templateUrl: './form-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CFormSkeleton {
  readonly VLabel = input('Loading…', { alias: 'label' });
  readonly VCards = input(2, { alias: 'cards' });

  protected readonly VCardItems = computed(() =>
    Array.from({ length: Math.max(1, this.VCards()) }, (_, VIndex) => VIndex),
  );
}
