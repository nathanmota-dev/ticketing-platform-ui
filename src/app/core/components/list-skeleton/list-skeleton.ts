import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Leading visual inside each placeholder row: none (bookings), circular avatar (users), or rectangular thumbnail (events). */
export type TListSkeletonMedia = 'none' | 'avatar' | 'thumbnail';

/** Vertical list loading skeleton shared by row-based listing pages. */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-list-skeleton',
  templateUrl: './list-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CListSkeleton {
  readonly VLabel = input('Loading…', { alias: 'label' });
  readonly VRows = input(4, { alias: 'rows' });
  readonly VMedia = input<TListSkeletonMedia>('none', { alias: 'media' });

  protected readonly VRowItems = computed(() =>
    Array.from({ length: Math.max(1, this.VRows()) }, (_, VIndex) => VIndex),
  );
}
