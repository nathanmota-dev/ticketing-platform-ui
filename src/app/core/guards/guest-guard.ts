import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { VAuthRedirectPath } from './auth-redirect';

/** Lets in only a visitor who isn't logged in, for the login and register pages. */
export const FGuestGuard: CanMatchFn = async () => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);

  await VAuth.MRestoreSession();
  return !VAuth.VIsAuthenticated() || VRouter.parseUrl(VAuthRedirectPath);
};
