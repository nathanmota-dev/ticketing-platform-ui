import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { VErrorMessages, VSessionExpiredMessage } from '../erros/error-messages';
import { FLoginPathFor, VHomePath } from '../guards/auth-redirect';
import { CAuthFacade } from '../services/auth-facade';
import { CToastService } from '../services/toast-service';
import { FIsApiUrl } from './credentials-interceptor';

/**
 * Reacts to the API saying the session is gone (401) or the user lacks the role (403):
 * on a 401 clears the local session, notifies the user and goes to the login of the area;
 * on a 403 notifies the user and goes home. The error still reaches the caller.
 */
export const FAuthErrorInterceptor: HttpInterceptorFn = (VRequest, VNext) => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);
  const VToast = inject(CToastService);

  return VNext(VRequest).pipe(
    tap({
      error: (VError: unknown) => {
        if (!(VError instanceof HttpErrorResponse) || !FIsApiUrl(VRequest.url)) {
          return;
        }

        if (VError.status === 401 && !FIsSessionProbe(VRequest)) {
          VAuth.MClearSession();
          VToast.MWarning(VSessionExpiredMessage, { id: 'auth-session-expired' });
          void VRouter.navigateByUrl(FLoginPathFor(VRouter.url));
        } else if (VError.status === 403 && !FIsWaitingQueuePassRequired(VError)) {
          VToast.MError(VErrorMessages.Forbidden, { id: 'auth-forbidden' });
          void VRouter.navigateByUrl(VHomePath);
        }
      },
    }),
  );
};

/** A 401 from these is an expected answer (wrong password, nobody logged in), not a lost session. */
function FIsSessionProbe(VRequest: HttpRequest<unknown>): boolean {
  const VEndpoint = VEnvironment.ApiEndpoint.AuthEndpoint;
  return (
    VRequest.url === VEndpoint.Login || (VRequest.method === 'GET' && VRequest.url === VEndpoint.Me)
  );
}

/** A 403 because the waiting-queue pass expired is handled by the booking page, not as a missing role. */
function FIsWaitingQueuePassRequired(VError: HttpErrorResponse): boolean {
  const VBody = VError.error;
  return (
    typeof VBody === 'object' &&
    VBody !== null &&
    !Array.isArray(VBody) &&
    (VBody as Record<string, unknown>)['code'] === 'WaitingQueuePassRequired'
  );
}
