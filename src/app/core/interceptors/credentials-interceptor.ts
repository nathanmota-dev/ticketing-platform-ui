import { HttpInterceptorFn } from '@angular/common/http';
import { VEnvironment } from '../enviroments/environment';

/**
 * Sends the session cookie with requests to the API, and only to it: a presigned upload to the bucket
 * or any other host gets no cookie.
 */
export const FCredentialsInterceptor: HttpInterceptorFn = (VRequest, VNext) =>
  VNext(FIsApiUrl(VRequest.url) ? VRequest.clone({ withCredentials: true }) : VRequest);

export function FIsApiUrl(VUrl: string): boolean {
  const VBase = VEnvironment.UrlBack;
  return VBase !== '' && (VUrl === VBase || VUrl.startsWith(VBase + '/'));
}
