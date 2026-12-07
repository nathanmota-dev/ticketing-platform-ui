import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

/** Loading placeholder mirroring the review & publish page (event summary + checklist on the left, publish card on the right). */
@Component({
  imports: [HlmSkeleton],
  selector: 'app-event-publish-skeleton',
  templateUrl: './event-publish-skeleton.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventPublishSkeleton {}
