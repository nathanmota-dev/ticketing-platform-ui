import { Routes } from '@angular/router';
import { FAuthGuard } from '../core/guards/auth-guard';
import { FGuestGuard } from '../core/guards/guest-guard';

/**
 * Login, register and the logged-in home. Login and register are only for visitors.
 * Spread into `app.routes.ts`, not loaded under an empty path: an empty-path parent with no matching child
 * would still match `/` and hide the consumer routes after it.
 */
const VAuthRoutes: Routes = [
  {
    path: 'login',
    title: 'Log In · Ticketer',
    canMatch: [FGuestGuard],
    loadComponent: () => import('./login/login').then((VModule) => VModule.CLogin),
  },
  {
    path: 'register',
    title: 'Sign Up · Ticketer',
    canMatch: [FGuestGuard],
    loadComponent: () => import('./register/register').then((VModule) => VModule.CRegister),
  },
  {
    path: 'home',
    title: 'Home · Ticketer',
    canMatch: [FAuthGuard],
    loadComponent: () => import('./home/home').then((VModule) => VModule.CHome),
  },
];

export default VAuthRoutes;
