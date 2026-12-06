import { HttpParams } from '@angular/common/http';

/** Values a query string can carry. Dates go as ISO 8601 strings. */
export type TQueryValue = string | number | boolean | null | undefined;

/**
 * Fills the `{name}` placeholders of an endpoint from `VEnvironment`, such as `/events/{id}`.
 * Each value is URI-encoded, so an id can't change the path.
 */
export function FResolveUrl(VTemplate: string, VParams: Record<string, string>): string {
  return VTemplate.replace(/\{(\w+)\}/g, (VPlaceholder, VName: string) => {
    if (!Object.hasOwn(VParams, VName)) {
      throw new Error(`Missing value for ${VPlaceholder} in ${VTemplate}.`);
    }
    return encodeURIComponent(VParams[VName]);
  });
}

/** Builds the query string of a list call, leaving out empty filters so they don't reach the API as `?search=`. */
export function FToHttpParams(VQuery: object = {}): HttpParams {
  let VParams = new HttpParams();
  for (const [VKey, VValue] of Object.entries(VQuery) as [string, TQueryValue][]) {
    if (VValue !== null && VValue !== undefined && VValue !== '') {
      VParams = VParams.set(VKey, String(VValue));
    }
  }
  return VParams;
}
