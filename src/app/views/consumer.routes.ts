import { Routes } from '@angular/router';
import { FCreateEventGuard } from '../core/guards/create-event-guard';

const VConsumerRoutes: Routes = [
  {
    path: '',
    title: 'Events · Ticketer',
    loadComponent: () => import('./events/events').then((VModule) => VModule.CEvents),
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
