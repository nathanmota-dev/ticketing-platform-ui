import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlSegment, UrlTree } from '@angular/router';
import { CAuthFacade } from '../services/auth-facade';
import { FAuthGuard } from './auth-guard';

describe('FAuthGuard', () => {
  function FRun(VLoggedIn: boolean, VPath: string[] = ['home']) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VIsAuthenticated').mockReturnValue(VLoggedIn);
    const VSegments = VPath.map((VPart) => new UrlSegment(VPart, {}));
    return TestBed.runInInjectionContext(() => FAuthGuard({}, VSegments, {} as never));
  }

  it('lets a logged-in user in', async () => {
    expect(await FRun(true)).toBe(true);
  });

  it('sends a visitor to login, remembering the page', async () => {
    const VResult = (await FRun(false, ['my-bookings', '42'])) as UrlTree;
    expect(VResult.toString()).toBe('/login?returnUrl=%2Fmy-bookings%2F42');
  });
});
