import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { CAuthFacade } from '../services/auth-facade';
import { FCreateEventGuard } from './create-event-guard';

describe('FCreateEventGuard', () => {
  function FRun(VRoles: TRole[] | null) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VIsAuthenticated').mockReturnValue(VRoles !== null);
    vi.spyOn(VAuth, 'VRoles').mockReturnValue(VRoles ?? []);
    return TestBed.runInInjectionContext(() => FCreateEventGuard({}, [], {} as never));
  }

  it('lets a visitor in', async () => {
    expect(await FRun(null)).toBe(true);
  });

  it('lets a customer in', async () => {
    expect(await FRun(['customer'])).toBe(true);
  });

  it.each(['organizer', 'admin'] as const)('sends an %s to the organizer events', async (VRole) => {
    expect(((await FRun([VRole])) as UrlTree).toString()).toBe('/organizer/events');
  });
});
