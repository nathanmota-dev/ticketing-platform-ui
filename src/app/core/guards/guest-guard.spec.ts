import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { CAuthFacade } from '../services/auth-facade';
import { FGuestGuard } from './guest-guard';

describe('FGuestGuard', () => {
  function FRun(VLoggedIn: boolean, VRoles: TRole[] = ['customer']) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VIsAuthenticated').mockReturnValue(VLoggedIn);
    vi.spyOn(VAuth, 'VRoles').mockReturnValue(VRoles);
    return TestBed.runInInjectionContext(() => FGuestGuard({}, [], {} as never));
  }

  it('lets a visitor in', async () => {
    expect(await FRun(false)).toBe(true);
  });

  it('sends a logged-in customer to /home', async () => {
    const VResult = (await FRun(true)) as UrlTree;
    expect(VResult.toString()).toBe('/home');
  });

  it('sends a logged-in organizer to /organizer/events', async () => {
    const VResult = (await FRun(true, ['organizer'])) as UrlTree;
    expect(VResult.toString()).toBe('/organizer/events');
  });
});
