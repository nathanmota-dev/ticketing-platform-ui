import { Routes } from '@angular/router';
import { FAuthGuard } from '../core/guards/auth-guard';
import { FGuestGuard } from '../core/guards/guest-guard';
import { FOrganizerGuestGuard } from '../core/guards/organizer-guest-guard';
import { FUnsavedChangesGuard } from '../core/guards/unsaved-changes-guard';

/**
 * Login and register of the consumer and of the organizer, only for visitors, and the home and account of any logged-in user.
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
    path: 'organizer/login',
    title: 'Organizer Log In · Ticketer',
    canMatch: [FOrganizerGuestGuard],
    loadComponent: () =>
      import('./organizer-login/organizer-login').then((VModule) => VModule.COrganizerLogin),
  },
  {
    path: 'organizer/register',
    title: 'Organizer Sign Up · Ticketer',
    canMatch: [FOrganizerGuestGuard],
    loadComponent: () =>
      import('./organizer-register/organizer-register').then(
        (VModule) => VModule.COrganizerRegister,
      ),
  },
  {
    path: 'account',
    title: 'My Account · Ticketer',
    canMatch: [FAuthGuard],
    canDeactivate: [FUnsavedChangesGuard],
    loadComponent: () => import('./account/account').then((VModule) => VModule.CAccount),
  },
  {
    path: 'home',
    title: 'Home · Ticketer',
    canMatch: [FAuthGuard],
    loadComponent: () => import('./home/home').then((VModule) => VModule.CHome),
  },
];

export default VAuthRoutes;
