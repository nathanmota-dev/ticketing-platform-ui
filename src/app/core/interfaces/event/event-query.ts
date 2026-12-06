import { IPageQuery } from '../common/page-query';

/** Filters of `GET /api/events`, the public list of published events. */
export interface IEventQuery extends IPageQuery {
  /** Part of the event's name. */
  search?: string | null;
  city?: string | null;
  category?: string | null;
  /** ISO 8601. Events starting at or after this. */
  from?: string | null;
  /** ISO 8601, after `from`. Events starting before this. */
  to?: string | null;
}
