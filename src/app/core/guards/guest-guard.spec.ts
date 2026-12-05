import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { FGuestGuard } from './guest-guard';

describe('FGuestGuard', () => {
  function FRun(VLoggedIn: boolean) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VIsAuthenticated').mockReturnValue(VLoggedIn);
    return TestBed.runInInjectionContext(() => FGuestGuard({}, [], {} as never));
  }

  it('lets a visitor in', async () => {
    expect(await FRun(false)).toBe(true);
  });

  it('sends a logged-in user to /home', async () => {
    const VResult = (await FRun(true)) as UrlTree;
    expect(VResult.toString()).toBe('/home');
  });
});
