import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { FLoginPathFor, VHomePath } from '../guards/auth-redirect';
import { CAuthFacade } from '../services/auth-facade';
import { FIsApiUrl } from './credentials-interceptor';

/**
 * Reacts to the API saying the session is gone (401) or the user lacks the role (403):
 * on a 401 clears the local session and goes to the login of the area; on a 403 goes home. The error still reaches the caller.
 */
export const FAuthErrorInterceptor: HttpInterceptorFn = (VRequest, VNext) => {
  const VAuth = inject(CAuthFacade);
  const VRouter = inject(Router);

  return VNext(VRequest).pipe(
    tap({
      error: (VError: unknown) => {
        if (!(VError instanceof HttpErrorResponse) || !FIsApiUrl(VRequest.url)) {
          return;
        }

        if (VError.status === 401 && !FIsSessionProbe(VRequest)) {
          VAuth.MClearSession();
          void VRouter.navigateByUrl(FLoginPathFor(VRouter.url));
        } else if (VError.status === 403) {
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
