/** A row of a seated section, in a venue or section request. */
export interface IVenueRowRequest {
  /** Up to 10 characters, different from the section's other rows. */
  label: string;
  /** Between 1 and 1000. */
  seatCount: number;
}
