import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { VOrganizerHomePath } from './auth-redirect';

/** Skips the Create Event invitation for who can already create events: an organizer or admin goes to their events. */
export const FCreateEventGuard: CanMatchFn = async () => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);

  await VAuth.MRestoreSession();
  return !VAuth.MHasRole('admin', 'organizer') || VRouter.parseUrl(VOrganizerHomePath);
};
