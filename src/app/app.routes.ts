import { Routes } from '@angular/router';
import { FRoleGuard } from './core/guards/role-guard';
import VAuthRoutes from './views/auth.routes';

export const VAppRoutes: Routes = [
  // Before `organizer`: its guard would stop a visitor from opening the organizer login and register.
  ...VAuthRoutes,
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
  {
    path: '**',
    title: 'Page Not Found · Ticketer',
    loadComponent: () => import('./views/not-found/not-found').then((VModule) => VModule.CNotFound),
  },
];
