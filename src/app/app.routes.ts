import { Routes } from '@angular/router';
import { FRoleGuard } from './core/guards/role-guard';

export const VAppRoutes: Routes = [
  {
    path: 'admin',
    canMatch: [FRoleGuard('admin')],
    loadChildren: () => import('./views/admin.routes'),
  },
  {
    path: 'organizer',
    canMatch: [FRoleGuard('admin', 'organizer')],
    loadChildren: () => import('./views/organizer.routes'),
  },
  {
    path: '',
    loadChildren: () => import('./views/consumer.routes'),
  },
];
