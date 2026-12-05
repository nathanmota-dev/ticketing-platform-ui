import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { VDefaultErrorMessage, VErrorMessages } from '../erros/error-messages';
import { VEnvironment } from '../enviroments/environment';
import { IAppError } from '../interfaces/common/app-error';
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
    const VErrors: IAppError[] = [];
    VHttpClient.get(VUrl).subscribe({ error: (VError: IAppError) => VErrors.push(VError) });
    return {
      VHttp: TestBed.inject(HttpTestingController),
      VErrors,
      VNavigate: vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true),
    };
  }

  it('hands a mapped API error to the caller with its message', () => {
    const { VHttp, VErrors } = FSetup();
    VHttp.expectOne(VUrl).flush(
      { code: 'TicketsUnavailable', message: '' },
      { status: 409, statusText: 'Conflict' },
    );
    expect(VErrors).toEqual([
      { status: 409, code: 'TicketsUnavailable', message: VErrorMessages.TicketsUnavailable },
    ]);
  });

  it('hands anything unmapped to the caller with the generic message', () => {
    const { VHttp, VErrors } = FSetup();
    VHttp.expectOne(VUrl).flush('<html>Bad Gateway</html>', {
      status: 502,
      statusText: 'Bad Gateway',
    });
    expect(VErrors).toEqual([{ status: 502, code: null, message: VDefaultErrorMessage }]);
  });

  it('hands a network failure to the caller with the generic message', () => {
    const { VHttp, VErrors } = FSetup();
    VHttp.expectOne(VUrl).error(new ProgressEvent('error'));
    expect(VErrors).toEqual([{ status: 0, code: null, message: VDefaultErrorMessage }]);
  });

  it('runs after the auth error interceptor, which still sees the raw 401', () => {
    const { VHttp, VErrors, VNavigate } = FSetup();
    VHttp.expectOne(VUrl).flush(
      { code: 'Unauthorized', message: '' },
      { status: 401, statusText: 'Unauthorized' },
    );
    expect(VNavigate).toHaveBeenCalledWith('/login');
    expect(VErrors[0].code).toBe('Unauthorized');
  });
});
