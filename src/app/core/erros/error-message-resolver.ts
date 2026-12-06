import { HttpErrorResponse } from '@angular/common/http';
import { IAppError } from '../interfaces/common/app-error';
import { TApiErrorCode } from '../interfaces/common/api-error';
import { VDefaultErrorMessage, VErrorMessages } from './error-messages';

/**
 * Turns any HTTP failure into an `IAppError`. Only a body with a known API code is trusted:
 * the text the server sent is never shown, so a proxy page or a stack trace can't reach the screen.
 */
export function FToAppError(VError: unknown): IAppError {
  const VStatus = VError instanceof HttpErrorResponse ? VError.status : 0;
  const VBody = VError instanceof HttpErrorResponse ? VError.error : undefined;
  const VCode = FGetApiErrorCode(VBody);

  if (VCode === null) {
    return { status: VStatus, code: null, message: VDefaultErrorMessage };
  }

  const VFieldErrors = VCode === 'InvalidParameters' ? FGetFieldErrors(VBody) : undefined;
  return {
    status: VStatus,
    code: VCode,
    message: VErrorMessages[VCode],
    ...(VFieldErrors ? { errors: VFieldErrors } : {}),
  };
}

/** The first validation message the API gave for a field (`email`, `password`...), or an empty string. */
export function FFieldError(VError: IAppError, VField: string): string {
  return VError.errors?.[VField]?.[0] ?? '';
}

/**
 * The `IAppError` behind a failed `rxResource`. The resource wraps whatever isn't an `Error` and keeps it as the
 * `cause`, so the error the interceptor built is read from there; anything else gets the generic message.
 */
export function FResourceError(VError: unknown): IAppError {
  const VCause = FIsRecord(VError) && 'cause' in VError ? VError['cause'] : VError;
  return FIsAppError(VCause) ? VCause : { status: 0, code: null, message: VDefaultErrorMessage };
}

/**
 * The message for a page whose resource failed to load. A malformed id gets a 404 with no body, so a 404 shows
 * `VNotFoundMessage` instead of the generic message.
 */
export function FLoadErrorMessage(VError: unknown, VNotFoundMessage: string): string {
  const VAppError = FResourceError(VError);
  return VAppError.status === 404 ? VNotFoundMessage : VAppError.message;
}

/** The message of a failed action: for `InvalidParameters`, the first field message the API gave. */
export function FActionErrorMessage(VError: IAppError): string {
  const VFirstField = Object.values(VError.errors ?? {})[0]?.[0];
  return VError.code === 'InvalidParameters' && VFirstField ? VFirstField : VError.message;
}

function FIsAppError(VValue: unknown): VValue is IAppError {
  return (
    FIsRecord(VValue) &&
    typeof VValue['status'] === 'number' &&
    typeof VValue['message'] === 'string' &&
    'code' in VValue
  );
}

function FGetApiErrorCode(VBody: unknown): TApiErrorCode | null {
  if (!FIsRecord(VBody) || typeof VBody['code'] !== 'string') {
    return null;
  }

  const VCode = VBody['code'];
  return Object.hasOwn(VErrorMessages, VCode) ? (VCode as TApiErrorCode) : null;
}

function FGetFieldErrors(VBody: unknown): Record<string, string[]> | undefined {
  if (!FIsRecord(VBody) || !FIsRecord(VBody['errors'])) {
    return undefined;
  }

  const VEntries = Object.entries(VBody['errors'])
    .map(([VField, VMessages]) => [
      VField,
      Array.isArray(VMessages) ? VMessages.filter((VMessage) => typeof VMessage === 'string') : [],
    ])
    .filter(([, VMessages]) => VMessages.length > 0);

  return VEntries.length > 0 ? Object.fromEntries(VEntries) : undefined;
}

function FIsRecord(VValue: unknown): VValue is Record<string, unknown> {
  return typeof VValue === 'object' && VValue !== null && !Array.isArray(VValue);
}
