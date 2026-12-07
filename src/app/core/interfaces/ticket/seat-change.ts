import { TSeatAvailability } from './seat-availability';

/** One seat whose ticket changed in the SSE `seats` event (`SeatChangeItem`). */
export interface ISeatChangeItem {
  sectionId: string;
  seatId: string;
  ticketId: string;
  status: Extract<TSeatAvailability, 'available' | 'taken'>;
}

/** Payload of the SSE `seats` event (`SeatChange`). */
export interface ISeatChange {
  eventId: string;
  occurredAt: string;
  seats: ISeatChangeItem[];
}

/** Events emitted by `GET /api/events/{eventId}/tickets/stream` (`SeatStreamController`). */
export type TSeatStreamEvent =
  | { type: 'ready'; eventId: string }
  | { type: 'seats'; change: ISeatChange }
  | { type: 'resync'; reason: string }
  | { type: 'heartbeat' }
  | { type: 'reconnecting' };
