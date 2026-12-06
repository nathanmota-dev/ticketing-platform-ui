import { Router, UrlSegment, UrlTree } from '@angular/router';
import { TRole } from '../interfaces/user/role';

/** Where a visitor goes when a page needs login, and where logout and a lost session land. */
export const VLoginPath = '/login';

/** Where a customer goes after login, and where a user without the role a page needs lands. */
export const VHomePath = '/home';

/** Where an organizer or admin goes after login. */
export const VOrganizerHomePath = '/organizer/events';

/** The login page, remembering the page the visitor tried to open. */
export function FLoginRedirect(VRouter: Router, VSegments: UrlSegment[]): UrlTree {
  const VReturnUrl = '/' + VSegments.map((VSegment) => VSegment.path).join('/');
  return VRouter.createUrlTree([VLoginPath], {
    queryParams: VReturnUrl === '/' ? {} : { returnUrl: VReturnUrl },
  });
}

/** The first page of a logged-in user: the organizer area for an organizer or admin, home for a customer. */
export function FLandingPathFor(VRoles: readonly TRole[]): string {
  return VRoles.includes('admin') || VRoles.includes('organizer') ? VOrganizerHomePath : VHomePath;
}

/**
 * The `returnUrl` to go back to after login, only when it's a path inside this app (no open redirect).
 * Otherwise, `VFallback`.
 */
export function FSafeReturnUrl(VValue: string | null | undefined, VFallback = VHomePath): string {
  return VValue && VValue.startsWith('/') && !VValue.startsWith('//') && !VValue.startsWith('/\\')
    ? VValue
    : VFallback;
}
