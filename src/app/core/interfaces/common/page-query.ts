/** Pagination of a list call. The API uses page 1 and 20 items when left out; `pageSize` goes up to 100. */
export interface IPageQuery {
  /** From 1. */
  page?: number;
  /** Between 1 and 100. */
  pageSize?: number;
}
