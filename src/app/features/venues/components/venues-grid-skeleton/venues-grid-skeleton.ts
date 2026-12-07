import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Three-column venue card grid placeholder shown while venues load. */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-venues-grid-skeleton',
  templateUrl: './venues-grid-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CVenuesGridSkeleton {
  readonly VCount = input(6, { alias: 'count' });

  protected readonly VItems = computed(() =>
    Array.from({ length: Math.max(1, this.VCount()) }, (_, VIndex) => VIndex),
  );
}
