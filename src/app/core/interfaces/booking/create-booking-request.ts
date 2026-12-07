/** Quantity of tickets to reserve in a `general_admission` section (`GeneralAdmissionItem`). */
export interface IGeneralAdmissionItem {
  sectionId: string;
  quantity: number;
}

/** Body of `POST /api/bookings` (`CreateBookingRequest`). Up to 10 tickets total per booking. */
export interface ICreateBookingRequest {
  eventId: string;
  ticketIds: string[];
  generalAdmission: IGeneralAdmissionItem[];
}
