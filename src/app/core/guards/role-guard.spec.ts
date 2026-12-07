import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlSegment, UrlTree } from '@angular/router';
import { TRole } from '../interfaces/user/role';
import { CAuthFacade } from '../services/auth-facade';
import { FRoleGuard } from './role-guard';

describe('FRoleGuard', () => {
  function FRunAt(VPath: string, VUserRoles: TRole[] | null, ...VAllowed: TRole[]) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VAuth = TestBed.inject(CAuthFacade);
    vi.spyOn(VAuth, 'MRestoreSession').mockResolvedValue();
    vi.spyOn(VAuth, 'VIsAuthenticated').mockReturnValue(VUserRoles !== null);
    vi.spyOn(VAuth, 'VRoles').mockReturnValue(VUserRoles ?? []);
    const VSegments = [new UrlSegment(VPath, {})];
    return TestBed.runInInjectionContext(() => FRoleGuard(...VAllowed)({}, VSegments, {} as never));
  }

  const FRun = (VUserRoles: TRole[] | null, ...VAllowed: TRole[]) =>
    FRunAt('admin', VUserRoles, ...VAllowed);

  it('lets in a user with one of the roles', async () => {
    expect(await FRun(['customer', 'organizer'], 'admin', 'organizer')).toBe(true);
  });

  it('sends a customer without the role home', async () => {
    const VResult = (await FRun(['customer'], 'admin')) as UrlTree;
    expect(VResult.toString()).toBe('/home');
  });

  it('sends an organizer without the role to their events, not the customer home', async () => {
    const VResult = (await FRun(['organizer'], 'admin')) as UrlTree;
    expect(VResult.toString()).toBe('/organizer/events');
  });

  it('sends a visitor to login, remembering the page', async () => {
    const VResult = (await FRun(null, 'admin')) as UrlTree;
    expect(VResult.toString()).toBe('/login?returnUrl=%2Fadmin');
  });

  it('sends a visitor of an organizer page to the organizer login', async () => {
    const VResult = (await FRunAt('organizer', null, 'organizer')) as UrlTree;
    expect(VResult.toString()).toBe('/organizer/login?returnUrl=%2Forganizer');
  });

  it('sends a customer from an organizer page to the one about organizer accounts', async () => {
    const VResult = (await FRunAt('organizer', ['customer'], 'organizer')) as UrlTree;
    expect(VResult.toString()).toBe('/create-event');
  });
});
