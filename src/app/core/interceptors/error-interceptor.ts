import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { FToAppError } from '../erros/error-message-resolver';

/**
 * Global error handling for HTTP calls: whatever went wrong, the caller gets an `IAppError`
 * with a message safe to show. Mapped API errors keep their message; anything else gets the generic one.
 * Registered first, so it wraps the other interceptors and they still see the raw `HttpErrorResponse`.
 */
export const FErrorInterceptor: HttpInterceptorFn = (VRequest, VNext) =>
  VNext(VRequest).pipe(catchError((VError: unknown) => throwError(() => FToAppError(VError))));
