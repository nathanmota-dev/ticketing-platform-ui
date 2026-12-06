/**
 * One section's batch in `POST /api/events/{eventId}/tickets`.
 * A `general_admission` section takes `quantity` (all the places left when left out); a `seated` one takes `rows`
 * (all its rows when left out), and the batch gets every seat of those rows that has no ticket yet.
 */
export interface ITicketBatchRequest {
  sectionId: string;
  /** Between the server's minimum and 1,000,000, with at most 2 decimal places. */
  price: number;
  /** Between 1 and 1,000,000. Only for `general_admission`. */
  quantity?: number | null;
  /** Labels of the rows to put on sale, up to 500. Only for `seated`. */
  rows?: string[] | null;
}
