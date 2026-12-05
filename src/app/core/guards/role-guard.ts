import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { CAuthFacade } from '../services/auth-facade';
import { VAuthRedirectPath } from './auth-redirect';

/** Lets in only a logged-in user with at least one of the roles. */
export function FRoleGuard(...VAllowed: TRole[]): CanMatchFn {
  return async () => {
    const VAuth = inject(CAuthFacade);
    const VRouter = inject(Router);

    await VAuth.MRestoreSession();
    return VAuth.MHasRole(...VAllowed) || VRouter.parseUrl(VAuthRedirectPath);
  };
}
