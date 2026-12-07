/** Lifecycle state of a booking (`BookingStatus`). */
export type TBookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'expired';

export const VBookingStatuses = {
  Pending: 'pending',
  Confirmed: 'confirmed',
  Cancelled: 'cancelled',
  Expired: 'expired',
} as const satisfies Record<string, TBookingStatus>;
