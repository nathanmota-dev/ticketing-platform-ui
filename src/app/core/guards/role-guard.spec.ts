import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { CAuthFacade } from '../services/auth-facade';
import { FRoleGuard } from './role-guard';

describe('FRoleGuard', () => {
  function FRun(VUserRoles: TRole[], ...VAllowed: TRole[]) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VRoles').mockReturnValue(VUserRoles);
    return TestBed.runInInjectionContext(() => FRoleGuard(...VAllowed)({}, [], {} as never));
  }

  it('lets in a user with one of the roles', async () => {
    expect(await FRun(['customer', 'organizer'], 'admin', 'organizer')).toBe(true);
  });

  it('sends a user without the role to /home', async () => {
    const VResult = (await FRun(['customer'], 'admin')) as UrlTree;
    expect(VResult.toString()).toBe('/home');
  });

  it('sends a visitor to /home', async () => {
    const VResult = (await FRun([], 'admin')) as UrlTree;
    expect(VResult.toString()).toBe('/home');
  });
});
