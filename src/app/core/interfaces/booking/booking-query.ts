import { IPageQuery } from '../common/page-query';
import { TBookingStatus } from './booking-status';

/** Query string of `GET /api/bookings/me` (`BookingQuery`). */
export interface IBookingQuery extends IPageQuery {
  status?: TBookingStatus | null;
}
