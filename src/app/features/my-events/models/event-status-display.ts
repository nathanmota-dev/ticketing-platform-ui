import { TBadgeVariant } from '../../../core/components/badge/badge';
import { TButtonVariant } from '../../../core/components/button/button';
import { TEventStatus } from '../../../core/interfaces/event/event-status';

/** How an event's status shows in the organizer pages: its badge and the action of its row. */
export interface IEventStatusDisplay {
  label: string;
  badge: TBadgeVariant;
  action: string;
  actionVariant: TButtonVariant;
}

export interface IEventStatusFilter {
  label: string;
  status: TEventStatus | null;
}

export const VEventStatusDisplay: Record<TEventStatus, IEventStatusDisplay> = {
  draft: { label: 'Draft', badge: 'primary', action: 'Continue', actionVariant: 'primary' },
  published: { label: 'Published', badge: 'success', action: 'Manage', actionVariant: 'outline' },
  cancelled: { label: 'Cancelled', badge: 'danger', action: 'View', actionVariant: 'outline' },
};

export const VEventStatusFilters: IEventStatusFilter[] = [
  { label: 'All', status: null },
  { label: 'Draft', status: 'draft' },
  { label: 'Published', status: 'published' },
  { label: 'Cancelled', status: 'cancelled' },
];
