import { ISidebarSection } from '../components/sidebar/sidebar';

/**
 * The admin sidebar: the admin's own pages, then the organizer and consumer flows an admin can also use.
 * A new admin page (all events, organizers…) is one item here plus its route in `views/admin.routes.ts`.
 */
export const VAdminNavigation: ISidebarSection[] = [
  {
    label: 'Admin',
    items: [
      { label: 'Overview', path: '/admin', exact: true },
      { label: 'Users', path: '/admin/users' },
    ],
  },
  {
    label: 'Organizer',
    items: [
      { label: 'My Events', path: '/organizer/events' },
      { label: 'Venues', path: '/organizer/venues' },
    ],
  },
  {
    label: 'Store',
    items: [{ label: 'Events', path: '/', exact: true }],
  },
];
