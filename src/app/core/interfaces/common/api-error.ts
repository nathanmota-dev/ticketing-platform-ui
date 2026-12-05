/** Codes of `ErrorCode.cs` in the API, sent as strings in `ErrorResponse.code`. */
export type TApiErrorCode =
  | 'InvalidParameters'
  | 'Conflict'
  | 'Unauthorized'
  | 'Forbidden'
  | 'TooManyRequests'
  | 'UserNotFound'
  | 'EmailAlreadyInUse'
  | 'InvalidRoles'
  | 'LastAdmin'
  | 'InvalidCredentials'
  | 'InvalidCurrentPassword'
  | 'VenueNotFound'
  | 'VenueSectionNotFound'
  | 'SectionNameInUse'
  | 'LastVenueSection'
  | 'VenueHasUpcomingEvents'
  | 'EventNotFound'
  | 'InvalidEventStatus'
  | 'EventAlreadyStarted'
  | 'InvalidVenue'
  | 'EventHasNoTickets'
  | 'InvalidSection'
  | 'InvalidTicketBatch'
  | 'SectionCapacityExceeded'
  | 'EventHasTickets'
  | 'SectionHasTickets'
  | 'BookingNotFound'
  | 'TicketsUnavailable'
  | 'InvalidTickets'
  | 'InvalidBookingStatus'
  | 'BookingExpired'
  | 'BookingBelowMinimumCharge'
  | 'HoldTooShort'
  | 'InvalidWebhookSignature'
  | 'PaymentProviderUnavailable'
  | 'PaymentInProgress'
  | 'WaitingQueuePassRequired'
  | 'NotInWaitingQueue'
  | 'InvalidUpload'
  | 'FileStorageUnavailable'
  | 'FileStorageNotConfigured'
  | 'InternalError';

/** Body of every error the API answers (`ErrorResponse`). */
export interface IApiError {
  code: TApiErrorCode;
  message: string;
  /** Validation errors per field. Only present when `code` is `InvalidParameters`. */
  errors?: Record<string, string[]>;
}
