import { ISeatTicket } from './seat-ticket';
import { ISectionTickets } from './section-tickets';

/**
 * Answer of `GET /api/events/{eventId}/tickets/sections/{sectionId}`: the section and its seat map, by row and
 * number. `seats` is empty for a `general_admission` section.
 */
export interface ISectionSeats {
  eventId: string;
  section: ISectionTickets;
  seats: ISeatTicket[];
}
