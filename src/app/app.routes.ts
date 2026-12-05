import { Routes } from '@angular/router';

export const VAppRoutes: Routes = [
  {
    path: '',
    loadChildren: () => import('./views/consumer.routes'),
  },
];
