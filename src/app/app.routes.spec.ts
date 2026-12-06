import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { TRole } from './core/interfaces/user/role';
import { CAuthFacade } from './core/services/auth-facade';
import { CEventFacade } from './core/services/event-facade';
import { CUserFacade } from './core/services/user-facade';
import { VAppRoutes } from './app.routes';
import { CEvents } from './views/events/events';
import { CHome } from './views/home/home';
import { CLogin } from './views/login/login';
import { CUsers } from './views/users/users';

describe('VAppRoutes', () => {
  async function FSetup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(VAppRoutes),
        {
          provide: CAuthFacade,
          useValue: {
            MRestoreSession: () => Promise.resolve(),
            VIsAuthenticated: () => false,
            MLogin: () => of({}),
          },
        },
      ],
    });
    return RouterTestingHarness.create();
  }

  it('opens the consumer events page at /', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/')).toBeInstanceOf(CEvents);
  });

  it('opens the login page at /login for a visitor', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/login')).toBeInstanceOf(CLogin);
  });

  describe('the admin pages', () => {
    async function FSetupAs(VRoles: TRole[] | null) {
      TestBed.configureTestingModule({
        providers: [
          provideRouter(VAppRoutes),
          {
            provide: CAuthFacade,
            useValue: {
              MRestoreSession: () => Promise.resolve(),
              VIsAuthenticated: () => VRoles !== null,
              VRoles: signal(VRoles ?? []),
              VCurrentUser: signal(VRoles ? { id: 'me', roles: VRoles } : null),
              MHasRole: (...VAllowed: TRole[]) =>
                VAllowed.some((VRole) => (VRoles ?? []).includes(VRole)),
            },
          },
          {
            provide: CUserFacade,
            useValue: { MList: () => of({ items: [], page: 1, pageSize: 20, total: 0 }) },
          },
          {
            provide: CEventFacade,
            useValue: { MListMine: () => of({ items: [], page: 1, pageSize: 20, total: 0 }) },
          },
        ],
      });
      return RouterTestingHarness.create();
    }

    it('opens the users page for an admin', async () => {
      const VHarness = await FSetupAs(['admin']);
      expect(await VHarness.navigateByUrl('/admin/users')).toBeInstanceOf(CUsers);
    });

    it('sends a customer home from the users page', async () => {
      const VHarness = await FSetupAs(['customer']);
      expect(await VHarness.navigateByUrl('/admin/users')).toBeInstanceOf(CHome);
      expect(TestBed.inject(Router).url).toBe('/home');
    });

    it('sends an organizer to their events from the users page', async () => {
      const VHarness = await FSetupAs(['organizer']);
      await VHarness.navigateByUrl('/admin/users');
      expect(TestBed.inject(Router).url).toBe('/organizer/events');
    });

    it('sends a visitor to login, remembering the users page', async () => {
      const VHarness = await FSetupAs(null);
      expect(await VHarness.navigateByUrl('/admin/users')).toBeInstanceOf(CLogin);
      expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fadmin%2Fusers');
    });
  });
});
