import { Routes } from '@angular/router';
import { FUnsavedChangesGuard } from '../core/guards/unsaved-changes-guard';

/** Admin pages. Reached through `/admin`, guarded by `FRoleGuard('admin')` in `app.routes.ts`. */
const VAdminRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Admin · Ticketer',
    loadComponent: () =>
      import('./admin-overview/admin-overview').then((VModule) => VModule.CAdminOverview),
  },
  {
    path: 'users',
    title: 'Users · Ticketer',
    loadComponent: () => import('./users/users').then((VModule) => VModule.CUsers),
  },
  {
    path: 'users/new',
    title: 'New User · Ticketer',
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./user-form/user-form').then((VModule) => VModule.CUserForm),
  },
  {
    path: 'users/:id/edit',
    title: 'Edit User · Ticketer',
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./user-form/user-form').then((VModule) => VModule.CUserForm),
  },
];

export default VAdminRoutes;
