/** One page of a list returned by the API. */
export interface IPagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  /** Total number of items across all pages. */
  total: number;
}
