import { TVenueSectionType } from '../venue/venue-section-type';
import { ITicketBatchStock } from './ticket-batch-stock';

/** Tickets of one section of an event (`SectionTicketsResponse`). */
export interface ISectionTickets {
  sectionId: string;
  name: string;
  type: TVenueSectionType;
  capacity: number;
  /** Tickets generated for the section, in all batches. */
  ticketCount: number;
  /** The batch on sale: the lowest-numbered one with free tickets. `null` when sold out or not generated. */
  currentBatch: ITicketBatchStock | null;
  /** Every batch of the section, by number. */
  batches: ITicketBatchStock[];
}
