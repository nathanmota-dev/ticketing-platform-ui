import { Routes } from '@angular/router';

/** Organizer pages. Reached through `/organizer`, guarded by `FRoleGuard('admin', 'organizer')` in `app.routes.ts`. */
const VOrganizerRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'events' },
  {
    path: 'events',
    title: 'My Events · Ticketer',
    loadComponent: () => import('./my-events/my-events').then((VModule) => VModule.CMyEvents),
  },
  {
    path: 'events/new',
    title: 'New Event · Ticketer',
    loadComponent: () => import('./event-form/event-form').then((VModule) => VModule.CEventForm),
  },
  {
    path: 'events/:id/edit',
    title: 'Edit Event · Ticketer',
    loadComponent: () => import('./event-form/event-form').then((VModule) => VModule.CEventForm),
  },
  {
    path: 'venues',
    title: 'Venues · Ticketer',
    loadComponent: () => import('./venues/venues').then((VModule) => VModule.CVenues),
  },
  {
    path: 'venues/new',
    title: 'New Venue · Ticketer',
    loadComponent: () => import('./venue-form/venue-form').then((VModule) => VModule.CVenueForm),
  },
  {
    path: 'venues/:id/edit',
    title: 'Edit Venue · Ticketer',
    loadComponent: () => import('./venue-form/venue-form').then((VModule) => VModule.CVenueForm),
  },
];

export default VOrganizerRoutes;
