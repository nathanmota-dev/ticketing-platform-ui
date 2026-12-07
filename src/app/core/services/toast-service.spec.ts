import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { toast, toastState } from '@spartan-ng/brain/sonner';
import { VErrorMessages } from '../erros/error-messages';
import { IAppError } from '../interfaces/common/app-error';
import { CToastService } from './toast-service';

describe('CToastService', () => {
  function FSetup() {
    toastState.reset();
    TestBed.configureTestingModule({});
    return TestBed.inject(CToastService);
  }

  afterEach(() => {
    vi.restoreAllMocks();
    toastState.reset();
  });

  it('creates a toast for each variant', () => {
    const VToast = FSetup();
    const VSuccessSpy = vi.spyOn(toast, 'success');
    const VErrorSpy = vi.spyOn(toast, 'error');
    const VWarningSpy = vi.spyOn(toast, 'warning');
    const VInfoSpy = vi.spyOn(toast, 'info');
    const VLoadingSpy = vi.spyOn(toast, 'loading');

    VToast.MDefault('Saved');
    VToast.MSuccess('Event created.', { duration: 3000 });
    VToast.MError('Delete failed.');
    VToast.MWarning('Session expiring.');
    VToast.MInfo('Logged out.');
    VToast.MLoading('Uploading...');

    expect(VSuccessSpy).toHaveBeenCalledWith('Event created.', { duration: 3000 });
    expect(VErrorSpy).toHaveBeenCalledWith('Delete failed.', undefined);
    expect(VWarningSpy).toHaveBeenCalledWith('Session expiring.', undefined);
    expect(VInfoSpy).toHaveBeenCalledWith('Logged out.', undefined);
    expect(VLoadingSpy).toHaveBeenCalledWith('Uploading...', undefined);
    expect(toastState.toasts().some((VItem) => VItem.title === 'Saved')).toBe(true);
  });

  it('dispatches through MShow for default and named variants', () => {
    const VToast = FSetup();
    const VWarningSpy = vi.spyOn(toast, 'warning');

    VToast.MShow('Plain notice');
    VToast.MShow('Careful', 'warning', { id: 'warn-1' });

    expect(toastState.toasts().some((VItem) => VItem.title === 'Plain notice')).toBe(true);
    expect(VWarningSpy).toHaveBeenCalledWith('Careful', { id: 'warn-1' });
  });

  it('dismisses a toast by id or all toasts', () => {
    const VToast = FSetup();
    const VDismissSpy = vi.spyOn(toast, 'dismiss');

    const VId = VToast.MLoading('Working...');
    VToast.MDismiss(VId);
    VToast.MDismiss();

    expect(VDismissSpy).toHaveBeenNthCalledWith(1, VId);
    expect(VDismissSpy).toHaveBeenNthCalledWith(2, undefined);
  });

  it('toasts non-field domain errors via MFromActionError', () => {
    const VToast = FSetup();
    const VErrorSpy = vi.spyOn(toast, 'error');
    const VDomainError: IAppError = {
      status: 409,
      code: 'VenueHasUpcomingEvents',
      message: VErrorMessages.VenueHasUpcomingEvents,
    };

    const VId = VToast.MFromActionError(VDomainError);

    expect(VId).not.toBeNull();
    expect(VErrorSpy).toHaveBeenCalledWith(VErrorMessages.VenueHasUpcomingEvents, undefined);
  });

  it('normalizes a raw HttpErrorResponse in MFromActionError', () => {
    const VToast = FSetup();
    const VErrorSpy = vi.spyOn(toast, 'error');
    const VHttpError = new HttpErrorResponse({
      status: 409,
      error: { code: 'LastAdmin', message: '' },
    });

    const VId = VToast.MFromActionError(VHttpError);

    expect(VId).not.toBeNull();
    expect(VErrorSpy).toHaveBeenCalledWith(VErrorMessages.LastAdmin, undefined);
  });

  it.each<IAppError>([
    { status: 0, code: null, message: 'Network error' },
    { status: 401, code: 'Unauthorized', message: VErrorMessages.Unauthorized },
    { status: 403, code: 'Forbidden', message: VErrorMessages.Forbidden },
    { status: 429, code: 'TooManyRequests', message: VErrorMessages.TooManyRequests },
    { status: 500, code: 'InternalError', message: VErrorMessages.InternalError },
    { status: 503, code: 'FileStorageUnavailable', message: VErrorMessages.FileStorageUnavailable },
    {
      status: 400,
      code: 'InvalidParameters',
      message: VErrorMessages.InvalidParameters,
      errors: { email: ['Invalid email.'] },
    },
    { status: 401, code: 'InvalidCredentials', message: VErrorMessages.InvalidCredentials },
    { status: 409, code: 'EmailAlreadyInUse', message: VErrorMessages.EmailAlreadyInUse },
  ])('skips global and inline field errors in MFromActionError (%o)', (VError) => {
    const VToast = FSetup();
    const VErrorSpy = vi.spyOn(toast, 'error');

    expect(VToast.MFromActionError(VError)).toBeNull();
    expect(VErrorSpy).not.toHaveBeenCalled();
  });
});
