import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { VDefaultErrorMessage, VErrorMessages } from '../erros/error-messages';
import { VEnvironment } from '../enviroments/environment';
import { IAppError } from '../interfaces/common/app-error';
import { CToastService } from '../services/toast-service';
import { FAuthErrorInterceptor } from './auth-error-interceptor';
import { FErrorInterceptor } from './error-interceptor';

const VUrl = VEnvironment.ApiEndpoint.BookingEndpoint.Mine;

describe('FErrorInterceptor', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([FErrorInterceptor, FAuthErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const VHttpClient = TestBed.inject(HttpClient);
    const VToast = TestBed.inject(CToastService);
    const VErrors: IAppError[] = [];
    const VErrorToast = vi.spyOn(VToast, 'MError').mockReturnValue('err');
    const VWarnToast = vi.spyOn(VToast, 'MWarning').mockReturnValue('warn');
    VHttpClient.get(VUrl).subscribe({ error: (VError: IAppError) => VErrors.push(VError) });
    return {
      VHttp: TestBed.inject(HttpTestingController),
      VErrors,
      VErrorToast,
      VWarnToast,
      VNavigate: vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true),
    };
  }

  it('hands a mapped API error to the caller with its message without a global toast for 4xx domain errors', () => {
    const { VHttp, VErrors, VErrorToast, VWarnToast } = FSetup();
    VHttp.expectOne(VUrl).flush(
      { code: 'TicketsUnavailable', message: '' },
      { status: 409, statusText: 'Conflict' },
    );
    expect(VErrors).toEqual([
      { status: 409, code: 'TicketsUnavailable', message: VErrorMessages.TicketsUnavailable },
    ]);
    expect(VErrorToast).not.toHaveBeenCalled();
    expect(VWarnToast).not.toHaveBeenCalled();
  });

  it('hands anything unmapped to the caller and shows an error toast for 5xx responses', () => {
    const { VHttp, VErrors, VErrorToast } = FSetup();
    VHttp.expectOne(VUrl).flush('<html>Bad Gateway</html>', {
      status: 502,
      statusText: 'Bad Gateway',
    });
    expect(VErrors).toEqual([{ status: 502, code: null, message: VDefaultErrorMessage }]);
    expect(VErrorToast).toHaveBeenCalledWith(VDefaultErrorMessage, { id: 'http-server-502' });
  });

  it('shows a warning toast on 429 TooManyRequests', () => {
    const { VHttp, VErrors, VWarnToast } = FSetup();
    VHttp.expectOne(VUrl).flush(
      { code: 'TooManyRequests', message: '' },
      { status: 429, statusText: 'Too Many Requests' },
    );
    expect(VErrors[0].code).toBe('TooManyRequests');
    expect(VWarnToast).toHaveBeenCalledWith(VErrorMessages.TooManyRequests, {
      id: 'http-rate-limit',
    });
  });

  it('hands a network failure to the caller and shows a network error toast', () => {
    const { VHttp, VErrors, VErrorToast } = FSetup();
    VHttp.expectOne(VUrl).error(new ProgressEvent('error'));
    expect(VErrors).toEqual([{ status: 0, code: null, message: VDefaultErrorMessage }]);
    expect(VErrorToast).toHaveBeenCalledWith(VDefaultErrorMessage, { id: 'http-network-error' });
  });

  it('runs after the auth error interceptor, which still sees the raw 401', () => {
    const { VHttp, VErrors, VNavigate, VErrorToast } = FSetup();
    VHttp.expectOne(VUrl).flush(
      { code: 'Unauthorized', message: '' },
      { status: 401, statusText: 'Unauthorized' },
    );
    expect(VNavigate).toHaveBeenCalledWith('/login');
    expect(VErrors[0].code).toBe('Unauthorized');
    expect(VErrorToast).not.toHaveBeenCalled();
  });
});
