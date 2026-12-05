import { TApiErrorCode } from './api-error';

/**
 * Every failed HTTP call reaches the caller as this, whatever the server answered:
 * a known API error keeps its code, anything else (network down, proxy page, unknown code) gets the generic message.
 */
export interface IAppError {
  /** HTTP status. `0` when the request never got an answer (offline, CORS, timeout). */
  status: number;
  /** The API's error code, or `null` when the answer wasn't a known API error. */
  code: TApiErrorCode | null;
  /** Message safe to show the user. */
  message: string;
  /** Validation errors per field, only for `InvalidParameters`. */
  errors?: Record<string, string[]>;
}
