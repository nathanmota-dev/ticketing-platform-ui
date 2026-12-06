export type TEventStatus = 'draft' | 'published' | 'cancelled';

export const VEventStatuses = {
  Draft: 'draft',
  Published: 'published',
  Cancelled: 'cancelled',
} as const satisfies Record<string, TEventStatus>;
