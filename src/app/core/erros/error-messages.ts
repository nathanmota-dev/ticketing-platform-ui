import { TApiErrorCode } from '../interfaces/common/api-error';

/** Shown for anything the API didn't answer with a known error code. */
export const VDefaultErrorMessage = 'Something went wrong. Please try again.';

/** Shown when the API rejects a request with 401 outside login and session restore. */
export const VSessionExpiredMessage = 'Your session expired. Please log in again.';

/** One message per API error code, mirroring `Common/ErrorCatalog.cs` in the API. */
export const VErrorMessages: Record<TApiErrorCode, string> = {
  InvalidParameters: 'One or more fields are invalid.',
  Conflict: 'The request conflicts with existing data.',
  Unauthorized: 'You need to log in to access this resource.',
  Forbidden: "You don't have permission to access this resource.",
  TooManyRequests: 'Too many requests. Try again later.',
  UserNotFound: 'User not found.',
  EmailAlreadyInUse: 'Email is already in use.',
  InvalidRoles: "One or more roles don't exist.",
  LastAdmin: 'The platform needs at least one admin.',
  InvalidCredentials: 'Email or password is incorrect.',
  InvalidCurrentPassword: 'Current password is missing or incorrect.',
  VenueNotFound: 'Venue not found.',
  VenueSectionNotFound: 'Venue section not found.',
  SectionNameInUse: 'Another section of this venue already uses this name.',
  LastVenueSection: 'A venue needs at least one section.',
  VenueHasUpcomingEvents:
    'This venue has upcoming events. It can be deleted once they are over or cancelled.',
  EventNotFound: 'Event not found.',
  InvalidEventStatus: "The event's status doesn't allow this action.",
  EventAlreadyStarted: 'The event has already started.',
  InvalidVenue: "The venue doesn't exist.",
  EventHasNoTickets: 'The event has no tickets.',
  InvalidSection: "The section isn't part of the event's venue.",
  InvalidTicketBatch: "The batch doesn't match the section's type or rows.",
  SectionCapacityExceeded: "The section doesn't have that many places left.",
  EventHasTickets: 'The event already has tickets.',
  SectionHasTickets: 'The section has tickets.',
  BookingNotFound: 'Booking not found.',
  TicketsUnavailable: "Some of the tickets aren't available anymore.",
  InvalidTickets: "Some of the tickets or sections can't be booked for this event.",
  InvalidBookingStatus: "The booking's status doesn't allow this action.",
  BookingExpired: 'The booking has expired.',
  BookingBelowMinimumCharge: "The booking's total is below the smallest charge.",
  HoldTooShort: "Too little time is left on the booking's hold to pay.",
  InvalidWebhookSignature: 'The webhook signature is invalid.',
  PaymentProviderUnavailable: 'The payment provider is unavailable. Try again.',
  PaymentInProgress: "The booking is being paid and can't be cancelled.",
  WaitingQueuePassRequired: 'Join the waiting queue and wait to be admitted before reserving.',
  NotInWaitingQueue: "You're not in the waiting queue.",
  InvalidUpload: "The uploaded file is missing, isn't yours or isn't accepted. Upload it again.",
  FileStorageUnavailable: 'The file storage is unavailable. Try again.',
  FileStorageNotConfigured: 'File uploads are off on this server.',
  InternalError: VDefaultErrorMessage,
};
