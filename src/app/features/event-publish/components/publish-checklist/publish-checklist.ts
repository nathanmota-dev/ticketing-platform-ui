import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IPublishCheck } from '../../models/publish-check';

/** The "Ready to publish" list: a check or a mark per item, and its detail. Buttons go in its content. */
@Component({
  selector: 'app-publish-checklist',
  templateUrl: './publish-checklist.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CPublishChecklist {
  readonly VChecks = input.required<IPublishCheck[]>({ alias: 'checks' });
  readonly VReady = input(false, { alias: 'ready' });
}
