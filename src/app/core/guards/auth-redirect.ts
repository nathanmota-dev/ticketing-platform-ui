import { Router, UrlSegment, UrlTree } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { FIsUnder } from '../utils/url-utils';

/** Where a visitor goes when a page needs login, and where logout and a lost session land. */
export const VLoginPath = '/login';

/** Where a customer goes after login, and where a user without the role a page needs lands. */
export const VHomePath = '/home';

/** Where an organizer goes after login. */
export const VOrganizerHomePath = '/organizer/events';

/** Where an admin goes after login. */
export const VAdminHomePath = '/admin';

/** The account of the logged-in user, for every role. */
export const VAccountPath = '/account';

/** The invitation to become an organizer. It also tells a customer that they need an organizer account. */
export const VCreateEventPath = '/create-event';

/** Every organizer page is under it, and so are the organizer login and register. */
export const VOrganizerPrefix = '/organizer';

export const VOrganizerLoginPath = '/organizer/login';
export const VOrganizerRegisterPath = '/organizer/register';

/** The login page for who was at `VUrl`: the organizer pages have their own. */
export function FLoginPathFor(VUrl: string): string {
  return FIsUnder(VUrl, VOrganizerPrefix) ? VOrganizerLoginPath : VLoginPath;
}

/** The login page a user sees after logging out: an organizer gets their own. */
export function FLogoutPathFor(VRoles: readonly TRole[]): string {
  return VRoles.includes('organizer') && !VRoles.includes('admin')
    ? VOrganizerLoginPath
    : VLoginPath;
}

/** The login page of the area, remembering the page the visitor tried to open. */
export function FLoginRedirect(VRouter: Router, VSegments: UrlSegment[]): UrlTree {
  const VReturnUrl = '/' + VSegments.map((VSegment) => VSegment.path).join('/');
  return VRouter.createUrlTree([FLoginPathFor(VReturnUrl)], {
    queryParams: VReturnUrl === '/' ? {} : { returnUrl: VReturnUrl },
  });
}

/** The first page of a logged-in user: the admin area for an admin, the organizer area for an organizer, home otherwise. */
export function FLandingPathFor(VRoles: readonly TRole[]): string {
  if (VRoles.includes('admin')) {
    return VAdminHomePath;
  }
  return VRoles.includes('organizer') ? VOrganizerHomePath : VHomePath;
}

/** Where a logged-in user goes when entering the organizer area: their events, or the invitation for a customer. */
export function FOrganizerEntryPathFor(VRoles: readonly TRole[]): string {
  return VRoles.includes('organizer') || VRoles.includes('admin')
    ? VOrganizerHomePath
    : VCreateEventPath;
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

/** Where the organizer login and register go next. Only who can open the organizer pages goes back to `returnUrl`. */
export function FOrganizerReturnUrl(
  VValue: string | null | undefined,
  VRoles: readonly TRole[],
): string {
  const VEntryPath = FOrganizerEntryPathFor(VRoles);
  return VEntryPath === VCreateEventPath ? VEntryPath : FSafeReturnUrl(VValue, VEntryPath);
}
