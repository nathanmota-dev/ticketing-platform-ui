import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { VEnvironment } from '../enviroments/environment';
import { VErrorMessages, VSessionExpiredMessage } from '../erros/error-messages';
import { CAuthFacade } from '../services/auth-facade';
import { CToastService } from '../services/toast-service';
import { FAuthErrorInterceptor } from './auth-error-interceptor';

const VEndpoint = VEnvironment.ApiEndpoint;

describe('FAuthErrorInterceptor', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([FAuthErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const VAuth = TestBed.inject(CAuthFacade);
    const VToast = TestBed.inject(CToastService);
    return {
      VHttpClient: TestBed.inject(HttpClient),
      VHttp: TestBed.inject(HttpTestingController),
      VClear: vi.spyOn(VAuth, 'MClearSession'),
      VNavigate: vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true),
      VWarnToast: vi.spyOn(VToast, 'MWarning').mockReturnValue('warn'),
      VErrorToast: vi.spyOn(VToast, 'MError').mockReturnValue('err'),
    };
  }

  function FFail(VHttp: HttpTestingController, VUrl: string, VStatus: number) {
    VHttp.expectOne(VUrl).flush(
      { code: 'Unauthorized', message: '' },
      { status: VStatus, statusText: '' },
    );
  }

  it('clears the session, warns the user and goes to login on a 401, and still passes the error on', () => {
    const { VHttpClient, VHttp, VClear, VNavigate, VWarnToast } = FSetup();
    const VError = vi.fn();
    VHttpClient.get(VEndpoint.BookingEndpoint.Mine).subscribe({ error: VError });
    FFail(VHttp, VEndpoint.BookingEndpoint.Mine, 401);

    expect(VClear).toHaveBeenCalled();
    expect(VWarnToast).toHaveBeenCalledWith(VSessionExpiredMessage, {
      id: 'auth-session-expired',
    });
    expect(VNavigate).toHaveBeenCalledWith('/login');
    expect(VError).toHaveBeenCalled();
  });

  it('goes to the organizer login on a 401 in the organizer pages', () => {
    const { VHttpClient, VHttp, VNavigate } = FSetup();
    vi.spyOn(TestBed.inject(Router), 'url', 'get').mockReturnValue('/organizer/events?page=2');
    VHttpClient.get(VEndpoint.BookingEndpoint.Mine).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.BookingEndpoint.Mine, 401);

    expect(VNavigate).toHaveBeenCalledWith('/organizer/login');
  });

  it('leaves a 401 from login or GET /auth/me alone without showing a toast', () => {
    const { VHttpClient, VHttp, VClear, VNavigate, VWarnToast, VErrorToast } = FSetup();
    VHttpClient.post(VEndpoint.AuthEndpoint.Login, {}).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.AuthEndpoint.Login, 401);
    VHttpClient.get(VEndpoint.AuthEndpoint.Me).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.AuthEndpoint.Me, 401);

    expect(VClear).not.toHaveBeenCalled();
    expect(VNavigate).not.toHaveBeenCalled();
    expect(VWarnToast).not.toHaveBeenCalled();
    expect(VErrorToast).not.toHaveBeenCalled();
  });

  it('notifies and goes home without clearing the session on a 403', () => {
    const { VHttpClient, VHttp, VClear, VNavigate, VErrorToast } = FSetup();
    VHttpClient.get(VEndpoint.UserEndpoint.List).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.UserEndpoint.List, 403);

    expect(VClear).not.toHaveBeenCalled();
    expect(VErrorToast).toHaveBeenCalledWith(VErrorMessages.Forbidden, { id: 'auth-forbidden' });
    expect(VNavigate).toHaveBeenCalledWith('/home');
  });

  it('leaves a 403 WaitingQueuePassRequired for the caller to redirect to the queue', () => {
    const { VHttpClient, VHttp, VClear, VNavigate, VErrorToast } = FSetup();
    const VError = vi.fn();
    VHttpClient.post(VEndpoint.BookingEndpoint.Create, {}).subscribe({ error: VError });
    VHttp.expectOne(VEndpoint.BookingEndpoint.Create).flush(
      { code: 'WaitingQueuePassRequired', message: '' },
      { status: 403, statusText: 'Forbidden' },
    );

    expect(VClear).not.toHaveBeenCalled();
    expect(VErrorToast).not.toHaveBeenCalled();
    expect(VNavigate).not.toHaveBeenCalled();
    expect(VError).toHaveBeenCalled();
  });

  it('ignores errors from other hosts', () => {
    const { VHttpClient, VHttp, VNavigate, VWarnToast, VErrorToast } = FSetup();
    VHttpClient.get('https://bucket.example.com/file').subscribe({ error: () => undefined });
    FFail(VHttp, 'https://bucket.example.com/file', 401);

    expect(VNavigate).not.toHaveBeenCalled();
    expect(VWarnToast).not.toHaveBeenCalled();
    expect(VErrorToast).not.toHaveBeenCalled();
  });
});
