import { Routes } from '@angular/router';

const VConsumerRoutes: Routes = [
  {
    path: '',
    title: 'Events · Ticketer',
    loadComponent: () => import('./events/events').then((VModule) => VModule.CEvents),
  },
];

export default VConsumerRoutes;
