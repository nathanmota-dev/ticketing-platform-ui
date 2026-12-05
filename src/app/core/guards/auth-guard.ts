import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { VAuthRedirectPath } from './auth-redirect';

/** Lets in only a logged-in user. */
export const FAuthGuard: CanMatchFn = async () => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);

  await VAuth.MRestoreSession();
  return VAuth.VIsAuthenticated() || VRouter.parseUrl(VAuthRedirectPath);
};
