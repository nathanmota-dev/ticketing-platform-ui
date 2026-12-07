import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { FToAppError } from '../erros/error-message-resolver';
import { CToastService } from '../services/toast-service';

/**
 * Global error handling for HTTP calls: whatever went wrong, the caller gets an `IAppError`
 * with a message safe to show. Also displays a toast for global infrastructure failures
 * (offline, rate limit, server errors), deduplicated by id.
 * Registered first, so it wraps the other interceptors and they still see the raw `HttpErrorResponse`.
 */
export const FErrorInterceptor: HttpInterceptorFn = (VRequest, VNext) => {
  const VToast = inject(CToastService);

  return VNext(VRequest).pipe(
    catchError((VError: unknown) => {
      const VAppError = FToAppError(VError);
      if (VAppError.status === 0) {
        VToast.MError(VAppError.message, { id: 'http-network-error' });
      } else if (VAppError.status === 429) {
        VToast.MWarning(VAppError.message, { id: 'http-rate-limit' });
      } else if (VAppError.status >= 500) {
        VToast.MError(VAppError.message, { id: `http-server-${VAppError.status}` });
      }
      return throwError(() => VAppError);
    }),
  );
};
