import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IUser } from '../interfaces/user/user';
import { CAuthFacade } from './auth-facade';
import { CToastService } from './toast-service';

const VEndpoint = VEnvironment.ApiEndpoint.AuthEndpoint;

const VUserMock: IUser = {
  id: '6f1c2a40-0000-4000-8000-000000000001',
  name: 'Maria Silva',
  email: 'maria@example.com',
  roles: ['customer', 'organizer'],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('CAuthFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VAuth: TestBed.inject(CAuthFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VRouter: TestBed.inject(Router),
      VSuccessToast: vi.spyOn(VToast, 'MSuccess').mockReturnValue('ok'),
      VInfoToast: vi.spyOn(VToast, 'MInfo').mockReturnValue('info'),
      VActionErrorToast: vi.spyOn(VToast, 'MFromActionError').mockReturnValue(null),
    };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('restores the session from GET /auth/me, once, without showing a toast', async () => {
    const { VAuth, VHttp, VSuccessToast, VInfoToast } = FSetup();
    const VFirst = VAuth.MRestoreSession();
    const VSecond = VAuth.MRestoreSession();
    VHttp.expectOne(VEndpoint.Me).flush(VUserMock);
    await Promise.all([VFirst, VSecond]);

    expect(VAuth.VCurrentUser()).toEqual(VUserMock);
    expect(VAuth.VIsAuthenticated()).toBe(true);
    expect(VAuth.VSessionChecked()).toBe(true);
    expect(VSuccessToast).not.toHaveBeenCalled();
    expect(VInfoToast).not.toHaveBeenCalled();

    await VAuth.MRestoreSession();
    VHttp.expectNone(VEndpoint.Me);
  });

  it('treats a 401 from GET /auth/me as logged out', async () => {
    const { VAuth, VHttp } = FSetup();
    const VRestore = VAuth.MRestoreSession();
    VHttp.expectOne(VEndpoint.Me).flush(
      { code: 'Unauthorized', message: 'Not logged in.' },
      { status: 401, statusText: 'Unauthorized' },
    );
    await VRestore;

    expect(VAuth.VCurrentUser()).toBeNull();
    expect(VAuth.VIsAuthenticated()).toBe(false);
    expect(VAuth.VSessionChecked()).toBe(true);
  });

  it('keeps the user and shows a success toast after a login', async () => {
    const { VAuth, VHttp, VSuccessToast } = FSetup();
    const VLogin = firstValueFrom(
      VAuth.MLogin({ email: 'maria@example.com', password: 's3nha-forte' }),
    );
    const VRequest = VHttp.expectOne(VEndpoint.Login);
    expect(VRequest.request.method).toBe('POST');
    expect(VRequest.request.body).toEqual({ email: 'maria@example.com', password: 's3nha-forte' });
    VRequest.flush(VUserMock);

    expect(await VLogin).toEqual(VUserMock);
    expect(VAuth.VCurrentUser()).toEqual(VUserMock);
    expect(VSuccessToast).toHaveBeenCalledWith('Logged in successfully.');
  });

  it('skips the login toast when called silently', async () => {
    const { VAuth, VHttp, VSuccessToast } = FSetup();
    const VLogin = firstValueFrom(
      VAuth.MLogin({ email: 'maria@example.com', password: 's3nha-forte' }, true),
    );
    VHttp.expectOne(VEndpoint.Login).flush(VUserMock);
    await VLogin;

    expect(VAuth.VCurrentUser()).toEqual(VUserMock);
    expect(VSuccessToast).not.toHaveBeenCalled();
  });

  it('registers without logging in and shows a success toast', async () => {
    const { VAuth, VHttp, VSuccessToast } = FSetup();
    const VRegister = firstValueFrom(
      VAuth.MRegister({ name: 'Maria', email: 'maria@example.com', password: 's3nha-forte' }),
    );
    VHttp.expectOne(VEndpoint.Register).flush(VUserMock);
    await VRegister;

    expect(VAuth.VIsAuthenticated()).toBe(false);
    expect(VSuccessToast).toHaveBeenCalledWith('Account created successfully.');
  });

  it('updates the user and shows a success toast after a profile change', async () => {
    const { VAuth, VHttp, VSuccessToast } = FSetup();
    const VUpdated = { ...VUserMock, name: 'Maria S.' };
    const VUpdate = firstValueFrom(
      VAuth.MUpdateProfile({ name: 'Maria S.', email: VUserMock.email }),
    );
    const VRequest = VHttp.expectOne(VEndpoint.Me);
    expect(VRequest.request.method).toBe('PUT');
    VRequest.flush(VUpdated);
    await VUpdate;

    expect(VAuth.VCurrentUser()?.name).toBe('Maria S.');
    expect(VSuccessToast).toHaveBeenCalledWith('Profile updated.');
  });

  it('clears the session and redirects on logout, even when the request fails', async () => {
    const { VAuth, VHttp, VRouter, VInfoToast } = FSetup();
    const VNavigate = vi.spyOn(VRouter, 'navigateByUrl').mockResolvedValue(true);
    const VLogin = firstValueFrom(
      VAuth.MLogin({ email: 'maria@example.com', password: 's3nha-forte' }),
    );
    VHttp.expectOne(VEndpoint.Login).flush(VUserMock);
    await VLogin;

    const VLogout = firstValueFrom(VAuth.MLogout()).catch(() => undefined);
    VHttp.expectOne(VEndpoint.Logout).flush(null, { status: 500, statusText: 'Server Error' });
    await VLogout;

    expect(VAuth.VCurrentUser()).toBeNull();
    expect(VNavigate).toHaveBeenCalledWith('/login');
    expect(VInfoToast).not.toHaveBeenCalled();
  });

  it('opens the given page and shows an info toast after logout', async () => {
    const { VAuth, VHttp, VRouter, VInfoToast } = FSetup();
    const VNavigate = vi.spyOn(VRouter, 'navigateByUrl').mockResolvedValue(true);
    const VLogout = firstValueFrom(VAuth.MLogout('/organizer/register'));
    VHttp.expectOne(VEndpoint.Logout).flush(null);
    await VLogout;

    expect(VNavigate).toHaveBeenCalledWith('/organizer/register');
    expect(VInfoToast).toHaveBeenCalledWith('You have been logged out.');
  });

  it('checks roles', async () => {
    const { VAuth, VHttp } = FSetup();
    expect(VAuth.MHasRole('customer')).toBe(false);

    const VLogin = firstValueFrom(
      VAuth.MLogin({ email: 'maria@example.com', password: 's3nha-forte' }),
    );
    VHttp.expectOne(VEndpoint.Login).flush(VUserMock);
    await VLogin;

    expect(VAuth.MHasRole('organizer')).toBe(true);
    expect(VAuth.MHasRole('admin')).toBe(false);
    expect(VAuth.MHasRole('admin', 'customer')).toBe(true);
  });
});
