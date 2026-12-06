import { IPageQuery } from '../common/page-query';

/** Filters of `GET /api/venues`. */
export interface IVenueQuery extends IPageQuery {
  /** Part of the venue's name. */
  search?: string | null;
  city?: string | null;
}
