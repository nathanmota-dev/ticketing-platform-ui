import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { TRole } from './core/interfaces/user/role';
import { CAuthFacade } from './core/services/auth-facade';
import { CEventFacade } from './core/services/event-facade';
import { CTicketFacade } from './core/services/ticket-facade';
import { CUserFacade } from './core/services/user-facade';
import { CVenueFacade } from './core/services/venue-facade';
import { VAppRoutes } from './app.routes';
import { CCreateEvent } from './views/create-event/create-event';
import { CEventDetail } from './views/event-detail/event-detail';
import { CEvents } from './views/events/events';
import { CHome } from './views/home/home';
import { CLogin } from './views/login/login';
import { CNotFound } from './views/not-found/not-found';
import { COrganizerLogin } from './views/organizer-login/organizer-login';
import { COrganizerRegister } from './views/organizer-register/organizer-register';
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
            VRoles: signal<TRole[]>([]),
            MLogin: () => of({}),
            MHasRole: () => false,
            VCurrentUser: signal(null),
          },
        },
        {
          provide: CEventFacade,
          useValue: {
            MList: () => of({ items: [], page: 1, pageSize: 12, total: 0 }),
            MGet: () =>
              of({
                id: 'event-1',
                name: 'Show',
                description: null,
                category: 'Concert',
                startsAt: '2027-03-22T20:00:00Z',
                endsAt: null,
                status: 'published',
                organizerId: 'org-1',
                venue: { id: 'v1', name: 'Hall', city: 'London', state: 'LDN', country: 'UK' },
                flyerKey: null,
                flyerUrl: null,
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
              }),
          },
        },
        {
          provide: CTicketFacade,
          useValue: { MGetAvailability: () => of({ eventId: 'event-1', sections: [] }) },
        },
        {
          provide: CVenueFacade,
          useValue: {
            MGet: () =>
              of({
                id: 'v1',
                name: 'Hall',
                address: 'Main St',
                city: 'London',
                state: 'LDN',
                country: 'UK',
                capacity: 100,
                createdById: 'org-1',
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
                sections: [],
              }),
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

  it('shows the not-found page for unknown paths and keeps the URL', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/dasda')).toBeInstanceOf(CNotFound);
    expect(TestBed.inject(Router).url).toBe('/dasda');
  });

  it('opens the public event detail page at /events/:id', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/events/event-1')).toBeInstanceOf(CEventDetail);
  });

  it('opens the login page at /login for a visitor', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/login')).toBeInstanceOf(CLogin);
  });

  it('opens the organizer entry pages for a visitor', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/create-event')).toBeInstanceOf(CCreateEvent);
    expect(await VHarness.navigateByUrl('/organizer/login')).toBeInstanceOf(COrganizerLogin);
    expect(await VHarness.navigateByUrl('/organizer/register')).toBeInstanceOf(COrganizerRegister);
  });

  it('sends a visitor from an organizer page to the organizer login', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/organizer/events')).toBeInstanceOf(COrganizerLogin);
    expect(TestBed.inject(Router).url).toBe('/organizer/login?returnUrl=%2Forganizer%2Fevents');
  });

  it('sends a visitor from My Account to login, remembering it', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/account')).toBeInstanceOf(CLogin);
    expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Faccount');
  });

  it('sends a visitor from My Bookings and Booking Details to login, remembering them', async () => {
    const VHarness = await FSetup();
    expect(await VHarness.navigateByUrl('/my-bookings')).toBeInstanceOf(CLogin);
    expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fmy-bookings');

    expect(await VHarness.navigateByUrl('/bookings/b-1')).toBeInstanceOf(CLogin);
    expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fbookings%2Fb-1');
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

    it('shows the not-found page for an admin opening an unknown admin path', async () => {
      const VHarness = await FSetupAs(['admin']);
      expect(await VHarness.navigateByUrl('/admin/does-not-exist')).toBeInstanceOf(CNotFound);
      expect(TestBed.inject(Router).url).toBe('/admin/does-not-exist');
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
