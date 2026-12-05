import { IPageQuery } from '../common/page-query';

/** Filters of `GET /api/users` (admin only). */
export interface IUserQuery extends IPageQuery {
  /** Part of the user's name or email. */
  search?: string | null;
}
