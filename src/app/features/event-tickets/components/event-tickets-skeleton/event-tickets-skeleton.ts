import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the organizer event tickets page (section batch cards + summary sidebar). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-event-tickets-skeleton',
  templateUrl: './event-tickets-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventTicketsSkeleton {}
