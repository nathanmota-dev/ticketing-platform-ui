import { Router, UrlSegment, UrlTree } from '@angular/router';

/** Where a visitor goes when a page needs login, and where logout and a lost session land. */
export const VLoginPath = '/login';

/** Where a logged-in user goes: after login, from the login page, or without the role a page needs. */
export const VHomePath = '/home';

/** The login page, remembering the page the visitor tried to open. */
export function FLoginRedirect(VRouter: Router, VSegments: UrlSegment[]): UrlTree {
  const VReturnUrl = '/' + VSegments.map((VSegment) => VSegment.path).join('/');
  return VRouter.createUrlTree([VLoginPath], {
    queryParams: VReturnUrl === '/' ? {} : { returnUrl: VReturnUrl },
  });
}

/** The `returnUrl` to go back to after login, only when it's a path inside this app (no open redirect). */
export function FSafeReturnUrl(VValue: string | null | undefined): string {
  return VValue && VValue.startsWith('/') && !VValue.startsWith('//') && !VValue.startsWith('/\\')
    ? VValue
    : VHomePath;
}
