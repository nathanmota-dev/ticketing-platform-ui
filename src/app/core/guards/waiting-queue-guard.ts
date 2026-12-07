import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CWaitingQueueFacade } from '../services/waiting-queue-facade';

/**
 * Checks with the API (`POST /api/waiting-queue`) whether the buyer can enter seat selection right away
 * or must wait in the virtual queue. When admitted (capacity open or queue feature off), lets navigation
 * proceed straight to `/events/:id/seats` with no flash of the waiting-line page.
 */
export const FWaitingQueueGuard: CanActivateFn = (VRoute) => {
  const VQueue = inject(CWaitingQueueFacade);
  const VRouter = inject(Router);
  const VEventId = VRoute.paramMap.get('id') ?? '';
  const VSectionId = VRoute.queryParamMap.get('section');

  if (VQueue.VHasValidPass()) {
    return true;
  }

  return VQueue.MJoin().pipe(
    map((VStatus) => {
      if (VStatus.status === 'admitted') {
        return true;
      }
      return VRouter.createUrlTree(['/events', VEventId, 'queue'], {
        queryParams: VSectionId ? { section: VSectionId } : {},
      });
    }),
    catchError(() => of(VRouter.createUrlTree(['/events', VEventId]))),
  );
};
