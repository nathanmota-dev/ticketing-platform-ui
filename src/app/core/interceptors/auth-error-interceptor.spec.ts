import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { VEnvironment } from '../enviroments/environment';
import { CAuthFacade } from '../services/auth-facade';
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
    return {
      VHttpClient: TestBed.inject(HttpClient),
      VHttp: TestBed.inject(HttpTestingController),
      VClear: vi.spyOn(VAuth, 'MClearSession'),
      VNavigate: vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true),
    };
  }

  function FFail(VHttp: HttpTestingController, VUrl: string, VStatus: number) {
    VHttp.expectOne(VUrl).flush(
      { code: 'Unauthorized', message: '' },
      { status: VStatus, statusText: '' },
    );
  }

  it('clears the session and goes to login on a 401, and still passes the error on', () => {
    const { VHttpClient, VHttp, VClear, VNavigate } = FSetup();
    const VError = vi.fn();
    VHttpClient.get(VEndpoint.BookingEndpoint.Mine).subscribe({ error: VError });
    FFail(VHttp, VEndpoint.BookingEndpoint.Mine, 401);

    expect(VClear).toHaveBeenCalled();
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

  it('leaves a 401 from login or GET /auth/me alone', () => {
    const { VHttpClient, VHttp, VClear, VNavigate } = FSetup();
    VHttpClient.post(VEndpoint.AuthEndpoint.Login, {}).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.AuthEndpoint.Login, 401);
    VHttpClient.get(VEndpoint.AuthEndpoint.Me).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.AuthEndpoint.Me, 401);

    expect(VClear).not.toHaveBeenCalled();
    expect(VNavigate).not.toHaveBeenCalled();
  });

  it('goes home without clearing the session on a 403', () => {
    const { VHttpClient, VHttp, VClear, VNavigate } = FSetup();
    VHttpClient.get(VEndpoint.UserEndpoint.List).subscribe({ error: () => undefined });
    FFail(VHttp, VEndpoint.UserEndpoint.List, 403);

    expect(VClear).not.toHaveBeenCalled();
    expect(VNavigate).toHaveBeenCalledWith('/home');
  });

  it('ignores errors from other hosts', () => {
    const { VHttpClient, VHttp, VNavigate } = FSetup();
    VHttpClient.get('https://bucket.example.com/file').subscribe({ error: () => undefined });
    FFail(VHttp, 'https://bucket.example.com/file', 401);

    expect(VNavigate).not.toHaveBeenCalled();
  });
});
