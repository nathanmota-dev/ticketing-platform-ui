import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type TEventStep = 'details' | 'tickets' | 'publish';

export interface IEventStepItem {
  step: TEventStep;
  label: string;
  /** Path under `/organizer/events/:id`. */
  path: string;
}

export const VEventSteps: IEventStepItem[] = [
  { step: 'details', label: 'Details', path: 'edit' },
  { step: 'tickets', label: 'Tickets', path: 'tickets' },
  { step: 'publish', label: 'Publish', path: 'publish' },
];

/**
 * The "Details · Tickets · Publish" steps of putting a draft on sale, at the top right of each step's page.
 * Steps before `current` show a check, unless they are `pending`. Once the event exists (`eventId`), the other steps are links to their pages.
 */
@Component({
  selector: 'app-event-steps',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './event-steps.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventSteps {
  readonly VCurrent = input.required<TEventStep>({ alias: 'current' });
  readonly VEventId = input<string | null>(null, { alias: 'eventId' });

  /** Steps before `current` that still miss something, so they keep their number instead of a check. */
  readonly VPending = input<TEventStep[]>([], { alias: 'pending' });

  protected readonly VCurrentIndex = computed(() =>
    VEventSteps.findIndex((VItem) => VItem.step === this.VCurrent()),
  );
  protected readonly VSteps = computed(() =>
    VEventSteps.map((VItem, VIndex) => ({
      ...VItem,
      done: VIndex < this.VCurrentIndex() && !this.VPending().includes(VItem.step),
    })),
  );
}
