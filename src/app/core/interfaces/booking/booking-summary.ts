import { TBookingStatus } from './booking-status';

/** A booking summary in `GET /api/bookings/me` (`BookingSummaryResponse`), without its tickets. */
export interface IBookingSummary {
  id: string;
  eventId: string;
  eventName: string;
  eventStartsAt: string;
  status: TBookingStatus;
  totalAmount: number;
  ticketCount: number;
  expiresAt: string;
  confirmedAt: string | null;
  createdAt: string;
}
