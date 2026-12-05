import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { FLoginRedirect } from './auth-redirect';

/** Lets in only a logged-in user; a visitor goes to the login page. */
export const FAuthGuard: CanMatchFn = async (_VRoute, VSegments) => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);

  await VAuth.MRestoreSession();
  return VAuth.VIsAuthenticated() || FLoginRedirect(VRouter, VSegments);
};
