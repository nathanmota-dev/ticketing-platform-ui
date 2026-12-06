import { IPageQuery } from '../common/page-query';
import { TEventStatus } from './event-status';

/** Filters of `GET /api/events/mine`: the events the logged-in user created (organizer or admin). */
export interface IMyEventsQuery extends IPageQuery {
  status?: TEventStatus | null;
}
