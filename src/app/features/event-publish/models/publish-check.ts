import { DatePipe, DecimalPipe } from '@angular/common';
import { IEvent } from '../../../core/interfaces/event/event';
import { IEventTickets } from '../../../core/interfaces/ticket/event-tickets';

/** One line of the "Ready to publish" list. A `required` check that isn't `done` keeps the event from publishing. */
export interface IPublishCheck {
  label: string;
  detail: string;
  done: boolean;
  required: boolean;
}

const VDatePipe = new DatePipe('en-US');
const VDecimalPipe = new DecimalPipe('en-US');

/** What the API checks before publishing (tickets, a date in the future), plus the optional flyer. */
export function FPublishChecks(
  VEvent: IEvent,
  VTickets: IEventTickets,
  VNow = Date.now(),
): IPublishCheck[] {
  const VTicketCount = VTickets.sections.reduce((VSum, VSection) => VSum + VSection.ticketCount, 0);
  const VBatchCount = VTickets.sections.reduce(
    (VSum, VSection) => VSum + VSection.batches.length,
    0,
  );
  const VInFuture = new Date(VEvent.startsAt).getTime() > VNow;

  return [
    { label: 'Venue chosen', detail: VEvent.venue.name, done: true, required: true },
    {
      label: 'Flyer uploaded',
      detail: VEvent.flyerUrl ? 'Shown on the event page' : 'Optional, but buyers notice it',
      done: VEvent.flyerUrl !== null,
      required: false,
    },
    {
      label: 'Tickets generated',
      detail:
        VTicketCount > 0
          ? `${VDecimalPipe.transform(VTicketCount)} in ${VBatchCount} ${VBatchCount === 1 ? 'batch' : 'batches'}`
          : 'Add at least one batch',
      done: VTicketCount > 0,
      required: true,
    },
    {
      label: 'Date in the future',
      detail: VInFuture
        ? (VDatePipe.transform(VEvent.startsAt, 'MMM dd, y') ?? '')
        : 'The event has already started',
      done: VInFuture,
      required: true,
    },
  ];
}

/** Whether every required check is done. */
export function FCanPublish(VChecks: IPublishCheck[]): boolean {
  return VChecks.every((VCheck) => VCheck.done || !VCheck.required);
}
