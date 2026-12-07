import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the seat-selection page (header, section tabs, seat map, and summary). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-choose-seat-skeleton',
  templateUrl: './choose-seat-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CChooseSeatSkeleton {}
