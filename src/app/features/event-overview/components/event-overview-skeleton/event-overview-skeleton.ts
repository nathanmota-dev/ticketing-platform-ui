import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the organizer event overview (header with flyer, 3 KPI cards, and sections list). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-event-overview-skeleton',
  templateUrl: './event-overview-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventOverviewSkeleton {}
