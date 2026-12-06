/** A venue in a list (`VenueSummaryResponse`). Dates are ISO 8601 strings. */
export interface IVenueSummary {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  /** Sum of the sections' capacities. */
  capacity: number;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}
