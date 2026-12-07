import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the public event detail layout (title, flyer, info columns, and section cards). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-event-detail-skeleton',
  templateUrl: './event-detail-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventDetailSkeleton {}
