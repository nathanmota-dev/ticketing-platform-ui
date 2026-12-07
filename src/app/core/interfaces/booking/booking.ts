import { IBookingItem } from './booking-item';
import { TBookingStatus } from './booking-status';

/** A booking with its tickets, returned by `POST /api/bookings` and `GET /api/bookings/{id}` (`BookingResponse`). */
export interface IBooking {
  id: string;
  eventId: string;
  eventName: string;
  eventStartsAt: string;
  status: TBookingStatus;
  totalAmount: number;
  expiresAt: string;
  confirmedAt: string | null;
  createdAt: string;
  items: IBookingItem[];
}
