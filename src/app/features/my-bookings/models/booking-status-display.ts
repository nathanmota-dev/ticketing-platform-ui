import { TBadgeVariant } from '../../../core/components/badge/badge';
import { TButtonVariant } from '../../../core/components/button/button';
import { TBookingStatus } from '../../../core/interfaces/booking/booking-status';

/** How a booking's status displays in My Bookings: badge, action button, and muted state. */
export interface IBookingStatusDisplay {
  label: string;
  badge: TBadgeVariant;
  action: string;
  actionVariant: TButtonVariant;
  muted: boolean;
}

export interface IBookingStatusFilter {
  label: string;
  status: TBookingStatus | null;
}

export const VBookingStatusDisplay: Record<TBookingStatus, IBookingStatusDisplay> = {
  pending: {
    label: 'Pending',
    badge: 'warning',
    action: 'Pay Now',
    actionVariant: 'primary',
    muted: false,
  },
  confirmed: {
    label: 'Confirmed',
    badge: 'success',
    action: 'Details',
    actionVariant: 'outline',
    muted: false,
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'outline',
    action: 'Details',
    actionVariant: 'outline',
    muted: true,
  },
  expired: {
    label: 'Expired',
    badge: 'outline',
    action: 'Details',
    actionVariant: 'outline',
    muted: true,
  },
};

export const VBookingStatusFilters: IBookingStatusFilter[] = [
  { label: 'All', status: null },
  { label: 'Confirmed', status: 'confirmed' },
  { label: 'Pending', status: 'pending' },
  { label: 'Cancelled', status: 'cancelled' },
  { label: 'Expired', status: 'expired' },
];
