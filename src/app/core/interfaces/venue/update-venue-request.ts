/** Body of `PUT /api/venues/{id}`. Sections change through their own endpoints. */
export interface IUpdateVenueRequest {
  /** Up to 200 characters. */
  name: string;
  /** Up to 300 characters. */
  address: string;
  /** Up to 100 characters. */
  city: string;
  /** Up to 100 characters. */
  state: string;
  /** Up to 100 characters. */
  country: string;
}
