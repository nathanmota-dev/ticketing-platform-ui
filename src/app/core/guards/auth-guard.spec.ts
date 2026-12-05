import { TestBed } from '@angular/core/testing';
import { CanMatchFn, provideRouter, UrlTree } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { FAuthGuard } from './auth-guard';

describe('FAuthGuard', () => {
  function FRun(VGuard: CanMatchFn, VLoggedIn: boolean) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VIsAuthenticated').mockReturnValue(VLoggedIn);
    return TestBed.runInInjectionContext(() => VGuard({}, [], {} as never));
  }

  it('lets a logged-in user in', async () => {
    expect(await FRun(FAuthGuard, true)).toBe(true);
  });

  it('sends a visitor to /home', async () => {
    const VResult = (await FRun(FAuthGuard, false)) as UrlTree;
    expect(VResult.toString()).toBe('/home');
  });
});
