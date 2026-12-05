import { IEventVenue } from './event-venue';
import { TEventStatus } from './event-status';

/** An event in a list (`EventSummaryResponse`). Dates are ISO 8601 strings. */
export interface IEventSummary {
  id: string;
  name: string;
  category: string;
  startsAt: string;
  endsAt: string | null;
  status: TEventStatus;
  organizerId: string;
  venue: IEventVenue;
  /** Public URL of the flyer, or `null` when there is none. */
  flyerUrl: string | null;
}
