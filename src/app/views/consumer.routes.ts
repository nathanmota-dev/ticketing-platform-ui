import { Routes } from '@angular/router';
import { FAuthGuard } from '../core/guards/auth-guard';
import { FCreateEventGuard } from '../core/guards/create-event-guard';
import { FWaitingQueueGuard } from '../core/guards/waiting-queue-guard';

const VConsumerRoutes: Routes = [
  {
    path: '',
    title: 'Events · Ticketer',
    loadComponent: () => import('./events/events').then((VModule) => VModule.CEvents),
  },
  {
    path: 'events/:id',
    title: 'Event Details · Ticketer',
    loadComponent: () =>
      import('./event-detail/event-detail').then((VModule) => VModule.CEventDetail),
  },
  {
    path: 'events/:id/queue',
    title: 'Waiting Line · Ticketer',
    canMatch: [FAuthGuard],
    loadComponent: () =>
      import('./waiting-queue/waiting-queue').then((VModule) => VModule.CWaitingQueue),
  },
  {
    path: 'events/:id/seats',
    title: 'Choose Seats · Ticketer',
    canMatch: [FAuthGuard],
    canActivate: [FWaitingQueueGuard],
    loadComponent: () =>
      import('./choose-seat/choose-seat').then((VModule) => VModule.CChooseSeat),
  },
  {
    path: 'bookings/:id/checkout',
    title: 'Checkout · Ticketer',
    canMatch: [FAuthGuard],
    loadComponent: () => import('./checkout/checkout').then((VModule) => VModule.CCheckout),
  },
  {
    path: 'create-event',
    title: 'Create Event · Ticketer',
    canMatch: [FCreateEventGuard],
    loadComponent: () =>
      import('./create-event/create-event').then((VModule) => VModule.CCreateEvent),
  },
];

export default VConsumerRoutes;
