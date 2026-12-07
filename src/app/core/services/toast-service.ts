import { Injectable } from '@angular/core';
import { ExternalToast, toast } from '@spartan-ng/brain/sonner';
import { FActionErrorMessage, FToAppError } from '../erros/error-message-resolver';
import { IAppError } from '../interfaces/common/app-error';

/** Supported visual variants of the Sonner toaster (`libs/ui/sonner`). */
export type TToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading';

/** Identifier returned when a toast is created, used to update or dismiss it. */
export type TToastId = string | number;

/** Additional options forwarded to `@spartan-ng/brain/sonner`. */
export type TToastOptions = ExternalToast;

/** Error codes handled inline on form fields rather than as toast notifications. */
const VInlineFieldErrorCodes = new Set<string>(['InvalidCredentials', 'EmailAlreadyInUse']);

/**
 * Application-wide notification service backed by Spartan's `HlmToaster` (`@spartan-ng/brain/sonner`).
 * Injected by facades and HTTP interceptors to show mutation feedback and global errors.
 */
@Injectable({ providedIn: 'root' })
export class CToastService {
  /**
   * Displays a toast notification for the given variant.
   *
   * @param VMessage Main text shown in the toast.
   * @param VVariant Visual variant of the toast (defaults to `'default'`).
   * @param VOptions Optional Sonner settings such as `description`, `duration`, `id`, or `action`.
   * @returns The created toast identifier.
   * @example
   * this.VToast.MShow('Event saved.', 'success');
   */
  MShow(
    VMessage: string,
    VVariant: TToastVariant = 'default',
    VOptions?: TToastOptions,
  ): TToastId {
    if (VVariant === 'default') {
      return this.MDefault(VMessage, VOptions);
    }
    return toast[VVariant](VMessage, VOptions);
  }

  /**
   * Displays a neutral default toast notification.
   *
   * @param VMessage Main text shown in the toast.
   * @param VOptions Optional Sonner settings such as `description`, `duration`, `id`, or `action`.
   * @returns The created toast identifier.
   * @example
   * this.VToast.MDefault('Changes synced.');
   */
  MDefault(VMessage: string, VOptions?: TToastOptions): TToastId {
    return toast(VMessage, VOptions);
  }

  /**
   * Displays a success toast notification with a check icon.
   *
   * @param VMessage Main text shown in the toast.
   * @param VOptions Optional Sonner settings such as `description`, `duration`, `id`, or `action`.
   * @returns The created toast identifier.
   * @example
   * this.VToast.MSuccess('Event published.');
   */
  MSuccess(VMessage: string, VOptions?: TToastOptions): TToastId {
    return toast.success(VMessage, VOptions);
  }

  /**
   * Displays an error toast notification with an error icon.
   *
   * @param VMessage Main text shown in the toast.
   * @param VOptions Optional Sonner settings such as `description`, `duration`, `id`, or `action`.
   * @returns The created toast identifier.
   * @example
   * this.VToast.MError('Unable to delete this venue.');
   */
  MError(VMessage: string, VOptions?: TToastOptions): TToastId {
    return toast.error(VMessage, VOptions);
  }

  /**
   * Displays a warning toast notification with a warning icon.
   *
   * @param VMessage Main text shown in the toast.
   * @param VOptions Optional Sonner settings such as `description`, `duration`, `id`, or `action`.
   * @returns The created toast identifier.
   * @example
   * this.VToast.MWarning('Your session expired. Please log in again.');
   */
  MWarning(VMessage: string, VOptions?: TToastOptions): TToastId {
    return toast.warning(VMessage, VOptions);
  }

  /**
   * Displays an informational toast notification with an info icon.
   *
   * @param VMessage Main text shown in the toast.
   * @param VOptions Optional Sonner settings such as `description`, `duration`, `id`, or `action`.
   * @returns The created toast identifier.
   * @example
   * this.VToast.MInfo('You have been logged out.');
   */
  MInfo(VMessage: string, VOptions?: TToastOptions): TToastId {
    return toast.info(VMessage, VOptions);
  }

  /**
   * Displays a loading toast notification with a spinner icon.
   *
   * @param VMessage Main text shown in the toast.
   * @param VOptions Optional Sonner settings such as `description`, `duration`, or `id`.
   * @returns The created toast identifier, which can be passed to `MDismiss` or updated by `id`.
   * @example
   * const VId = this.VToast.MLoading('Uploading flyer...');
   */
  MLoading(VMessage: string, VOptions?: TToastOptions): TToastId {
    return toast.loading(VMessage, VOptions);
  }

  /**
   * Displays an error toast for a failed mutation when it is neither a global HTTP error
   * (already toasted by the interceptors) nor a field-level validation error (shown inline in forms).
   *
   * @param VError The `IAppError` (or raw HTTP error) raised by a facade mutation.
   * @param VOptions Optional Sonner settings.
   * @returns The created toast identifier, or `null` when the error is skipped.
   * @example
   * tap({ error: (VError) => this.VToast.MFromActionError(VError) })
   */
  MFromActionError(VError: unknown, VOptions?: TToastOptions): TToastId | null {
    const VAppError = FNormalizeAppError(VError);
    if (!FShouldToastActionError(VAppError)) {
      return null;
    }
    return this.MError(FActionErrorMessage(VAppError), VOptions);
  }

  /**
   * Dismisses a specific toast by id, or all visible toasts when omitted.
   *
   * @param VId Identifier of the toast to dismiss, or `undefined` to dismiss all.
   * @returns The dismissed toast identifier, if any.
   * @example
   * this.VToast.MDismiss(VId);
   */
  MDismiss(VId?: TToastId): TToastId | undefined {
    return toast.dismiss(VId);
  }
}

function FNormalizeAppError(VError: unknown): IAppError {
  if (
    typeof VError === 'object' &&
    VError !== null &&
    'status' in VError &&
    typeof (VError as Record<string, unknown>)['status'] === 'number' &&
    'message' in VError &&
    typeof (VError as Record<string, unknown>)['message'] === 'string' &&
    'code' in VError
  ) {
    return VError as IAppError;
  }
  return FToAppError(VError);
}

function FShouldToastActionError(VError: IAppError): boolean {
  // Handled globally by FErrorInterceptor and FAuthErrorInterceptor.
  if (
    VError.status === 0 ||
    VError.status === 401 ||
    VError.status === 403 ||
    VError.status === 429 ||
    VError.status >= 500
  ) {
    return false;
  }
  // Field validation errors are displayed inline on the form inputs.
  if (VError.code === 'InvalidParameters' && VError.errors) {
    return false;
  }
  if (VError.code !== null && VInlineFieldErrorCodes.has(VError.code)) {
    return false;
  }
  return true;
}
