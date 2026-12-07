/** A ticket belonging to a booking (`BookingItemResponse`). Seat fields are `null` for general admission. */
export interface IBookingItem {
  ticketId: string;
  sectionId: string;
  sectionName: string;
  seatId: string | null;
  row: string | null;
  seatNumber: number | null;
  price: number;
}
