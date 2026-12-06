import { TSeatAvailability } from './seat-availability';

/** A seat of a section and its ticket for the event, if any (`SeatTicketResponse`). */
export interface ISeatTicket {
  seatId: string;
  row: string;
  number: number;
  /** `null` when no batch includes the seat yet. */
  ticketId: string | null;
  batchNumber: number | null;
  price: number | null;
  status: TSeatAvailability;
}
