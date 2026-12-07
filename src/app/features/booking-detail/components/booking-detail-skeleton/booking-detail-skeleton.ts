import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the booking detail page (status header + booking summary and ticket pass columns). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-booking-detail-skeleton',
  templateUrl: './booking-detail-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CBookingDetailSkeleton {}
