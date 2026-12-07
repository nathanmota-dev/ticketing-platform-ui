import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { FOrganizerEntryPathFor } from './auth-redirect';

/**
 * Lets in only a visitor, for the organizer login and register pages. An organizer or admin goes to the organizer
 * events; a customer, to the page that explains they need an organizer account.
 */
export const FOrganizerGuestGuard: CanMatchFn = async () => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);

  await VAuth.MRestoreSession();
  return !VAuth.VIsAuthenticated() || VRouter.parseUrl(FOrganizerEntryPathFor(VAuth.VRoles()));
};
