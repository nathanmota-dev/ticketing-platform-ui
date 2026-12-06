/** A batch of a section and how many of its tickets are free (`TicketBatchStockResponse`). */
export interface ITicketBatchStock {
  /** 1 for the first batch of the section, then 2, 3... */
  number: number;
  price: number;
  quantity: number;
  available: number;
}
