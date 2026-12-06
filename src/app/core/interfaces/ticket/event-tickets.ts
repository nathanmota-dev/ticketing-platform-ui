import { ISectionTickets } from './section-tickets';

/** Answer of `GET /api/events/{eventId}/tickets`: every section of the venue, by name, with or without tickets. */
export interface IEventTickets {
  eventId: string;
  sections: ISectionTickets[];
}
