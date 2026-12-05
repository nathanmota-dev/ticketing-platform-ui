export type TRole = 'admin' | 'organizer' | 'customer';

export const VRoles = {
  Admin: 'admin',
  Organizer: 'organizer',
  Customer: 'customer',
} as const satisfies Record<string, TRole>;
