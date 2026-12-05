/** A batch of tickets created for a section (`TicketBatchResponse`). */
export interface ITicketBatch {
  id: string;
  sectionId: string;
  sectionName: string;
  /** Order of the batch in its section, from 1. */
  number: number;
  price: number;
  quantity: number;
}
