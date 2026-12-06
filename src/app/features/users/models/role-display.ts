import { TBadgeVariant } from '../../../core/components/badge/badge';
import { TRole } from '../../../core/interfaces/user/role';

/** How a role shows in the admin pages: its badge and what it lets the user do. */
export interface IRoleDisplay {
  role: TRole;
  label: string;
  badge: TBadgeVariant;
  description: string;
}

/** In the order they are listed: the most powerful role first. */
export const VRoleDisplays: IRoleDisplay[] = [
  {
    role: 'admin',
    label: 'Admin',
    badge: 'primary',
    description: 'Manages users and everything on the platform.',
  },
  {
    role: 'organizer',
    label: 'Organizer',
    badge: 'success',
    description: 'Creates events and venues, and sells tickets.',
  },
  {
    role: 'customer',
    label: 'Customer',
    badge: 'outline',
    description: 'Buys tickets for events.',
  },
];

/** The roles of a user in the order of `VRoleDisplays`, whatever order the API sent them in. */
export function FRoleDisplaysOf(VRoles: readonly TRole[]): IRoleDisplay[] {
  return VRoleDisplays.filter((VDisplay) => VRoles.includes(VDisplay.role));
}
