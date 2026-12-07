import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Four-column card grid placeholder shown while the public events listing loads. */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-events-grid-skeleton',
  templateUrl: './events-grid-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventsGridSkeleton {
  readonly VCount = input(8, { alias: 'count' });

  protected readonly VItems = computed(() =>
    Array.from({ length: Math.max(1, this.VCount()) }, (_, VIndex) => VIndex),
  );
}
