import { IPageQuery } from '../common/page-query';
import { TEventStatus } from './event-status';

/** Filters of `GET /api/events/mine`: the logged-in organizer's events, or every event for an admin. */
export interface IMyEventsQuery extends IPageQuery {
  status?: TEventStatus | null;
}
