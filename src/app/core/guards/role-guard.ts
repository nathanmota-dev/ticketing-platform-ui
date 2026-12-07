import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { CAuthFacade } from '../services/auth-facade';
import {
  FLandingPathFor,
  FLoginRedirect,
  VCreateEventPath,
  VOrganizerPrefix,
} from './auth-redirect';

/**
 * Lets in only a user with at least one of the roles. A visitor goes to login; a user without the role, to the first
 * page of the roles they have (an organizer opening an admin link lands on their events, not on the customer home).
 * On an organizer page, a user without the role goes to the page that explains how to get an organizer account.
 */
export function FRoleGuard(...VAllowed: TRole[]): CanMatchFn {
  return async (_VRoute, VSegments) => {
    const VAuth = inject(CAuthFacade);
    const VRouter = inject(Router);

    await VAuth.MRestoreSession();
    if (!VAuth.VIsAuthenticated()) {
      return FLoginRedirect(VRouter, VSegments);
    }
    if (VAuth.MHasRole(...VAllowed)) {
      return true;
    }
    const VIsOrganizerPage = `/${VSegments[0]?.path}` === VOrganizerPrefix;
    return VRouter.parseUrl(VIsOrganizerPage ? VCreateEventPath : FLandingPathFor(VAuth.VRoles()));
  };
}
