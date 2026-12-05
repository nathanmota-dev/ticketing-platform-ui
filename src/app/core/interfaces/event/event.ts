import { IEventVenue } from './event-venue';
import { TEventStatus } from './event-status';

/** One event with all its fields (`EventResponse`). Dates are ISO 8601 strings. */
export interface IEvent {
  id: string;
  name: string;
  description: string | null;
  category: string;
  startsAt: string;
  endsAt: string | null;
  status: TEventStatus;
  organizerId: string;
  venue: IEventVenue;
  /** Storage key of the flyer, to send back unchanged in an update. */
  flyerKey: string | null;
  /** Public URL of the flyer, or `null` when there is none. */
  flyerUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
