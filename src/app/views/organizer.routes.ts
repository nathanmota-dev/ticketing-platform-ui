import { Routes } from '@angular/router';
import { FUnsavedChangesGuard } from '../core/guards/unsaved-changes-guard';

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
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./event-form/event-form').then((VModule) => VModule.CEventForm),
  },
  {
    path: 'events/:id/edit',
    title: 'Edit Event · Ticketer',
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./event-form/event-form').then((VModule) => VModule.CEventForm),
  },
  {
    path: 'events/:id',
    title: 'Event · Ticketer',
    loadComponent: () =>
      import('./event-overview/event-overview').then((VModule) => VModule.CEventOverview),
  },
  {
    path: 'events/:id/tickets',
    title: 'Tickets · Ticketer',
    loadComponent: () =>
      import('./event-tickets/event-tickets').then((VModule) => VModule.CEventTickets),
  },
  {
    path: 'events/:id/publish',
    title: 'Review & Publish · Ticketer',
    loadComponent: () =>
      import('./event-publish/event-publish').then((VModule) => VModule.CEventPublish),
  },
  {
    path: 'venues',
    title: 'Venues · Ticketer',
    loadComponent: () => import('./venues/venues').then((VModule) => VModule.CVenues),
  },
  {
    path: 'venues/new',
    title: 'New Venue · Ticketer',
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./venue-form/venue-form').then((VModule) => VModule.CVenueForm),
  },
  {
    path: 'venues/:id/edit',
    title: 'Edit Venue · Ticketer',
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./venue-form/venue-form').then((VModule) => VModule.CVenueForm),
  },
];

export default VOrganizerRoutes;
