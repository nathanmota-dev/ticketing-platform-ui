import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { provideRouter, Router, Routes } from '@angular/router';
import { CApp } from './app';
import { TRole } from './core/interfaces/user/role';
import { CAuthFacade } from './core/services/auth-facade';

@Component({ template: '' })
class CEmptyPage {}

describe('CApp', () => {
  function FSetup(VRoutes: Routes = [], VAuthenticated = false, VRoleList: TRole[] = []) {
    const VIsAuthenticated = signal(VAuthenticated);
    const VRoles = signal<TRole[]>(VRoleList);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(VRoutes),
        {
          provide: CAuthFacade,
          useValue: { VIsAuthenticated, VRoles },
        },
      ],
    });
    return { VIsAuthenticated, VRoles };
  }

  const VAreaRoutes: Routes = [
    { path: 'admin/users', component: CEmptyPage },
    { path: 'organizer/events', component: CEmptyPage },
    { path: 'login', component: CEmptyPage },
    { path: '**', component: CEmptyPage },
  ];

  it('renders the navbar, the router outlet, the footer and the toaster', async () => {
    FSetup();
    const VFixture = TestBed.createComponent(CApp);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('app-navbar')).not.toBeNull();
    expect(VElement.querySelector('main router-outlet')).not.toBeNull();
    expect(VElement.querySelector('app-footer')).not.toBeNull();
    expect(VElement.querySelector('hlm-toaster')).not.toBeNull();
  });

  it('shows the organizer navbar on the organizer pages', async () => {
    FSetup([
      { path: 'organizer/events', component: CEmptyPage },
      { path: '', component: CEmptyPage },
    ]);
    const VFixture = TestBed.createComponent(CApp);
    const VRouter = TestBed.inject(Router);
    const VElement = VFixture.nativeElement as HTMLElement;
    const FLinks = () =>
      Array.from(VElement.querySelectorAll('app-navbar nav a')).map((VLink) =>
        VLink.textContent?.trim(),
      );

    await VRouter.navigateByUrl('/organizer/events');
    await VFixture.whenStable();
    expect(FLinks()).toEqual(['My Events', 'Venues']);

    await VRouter.navigateByUrl('/');
    await VFixture.whenStable();
    expect(FLinks()).toEqual(['Events', 'My Bookings', 'Create Event']);
  });

  it('shows My Account in the navbar once the user is logged in', async () => {
    const { VIsAuthenticated } = FSetup();
    const VFixture = TestBed.createComponent(CApp);
    const VElement = VFixture.nativeElement as HTMLElement;
    await VFixture.whenStable();
    expect(VElement.querySelector('app-navbar')?.textContent).toContain('Login/Register');

    VIsAuthenticated.set(true);
    await VFixture.whenStable();
    const VNavbarText = VElement.querySelector('app-navbar')?.textContent;
    expect(VNavbarText).toContain('My Account');
    expect(VNavbarText).not.toContain('Login/Register');
  });

  it('shows the sidebar and the admin navbar to an admin on the admin and organizer pages', async () => {
    FSetup(VAreaRoutes, true, ['admin']);
    const VFixture = TestBed.createComponent(CApp);
    const VRouter = TestBed.inject(Router);
    const VElement = VFixture.nativeElement as HTMLElement;
    const FNavbarLinks = () => VElement.querySelectorAll('app-navbar nav a').length;

    for (const VUrl of ['/admin/users', '/organizer/events']) {
      await VRouter.navigateByUrl(VUrl);
      await VFixture.whenStable();
      expect(VElement.querySelector('main app-sidebar')).not.toBeNull();
      expect(FNavbarLinks()).toBe(0);
    }

    await VRouter.navigateByUrl('/');
    await VFixture.whenStable();
    expect(VElement.querySelector('app-sidebar')).toBeNull();
    expect(FNavbarLinks()).toBe(3);
  });

  it.each(['/organizer/login?returnUrl=%2Forganizer', '/organizer/register'])(
    'shows the consumer navbar and no footer at %s',
    async (VUrl) => {
      FSetup(VAreaRoutes, false);
      const VFixture = TestBed.createComponent(CApp);
      const VRouter = TestBed.inject(Router);
      const VElement = VFixture.nativeElement as HTMLElement;

      await VRouter.navigateByUrl(VUrl);
      await VFixture.whenStable();
      expect(VElement.querySelector('app-navbar')?.textContent).toContain('Login/Register');
      expect(VElement.querySelector('app-footer')).toBeNull();

      await VRouter.navigateByUrl('/login');
      await VFixture.whenStable();
      expect(VElement.querySelector('app-footer')).not.toBeNull();
    },
  );

  it('shows no sidebar to an organizer', async () => {
    FSetup(VAreaRoutes, true, ['organizer']);
    const VFixture = TestBed.createComponent(CApp);
    await TestBed.inject(Router).navigateByUrl('/organizer/events');
    await VFixture.whenStable();
    expect((VFixture.nativeElement as HTMLElement).querySelector('app-sidebar')).toBeNull();
  });

  it.each<[TRole, string[], boolean]>([
    ['admin', [], true],
    ['organizer', ['My Events', 'Venues'], false],
    ['customer', ['Events', 'My Bookings', 'Create Event'], false],
  ])('opens My Account and keeps the navigation of an %s', async (VRole, VLinks, VSidebar) => {
    FSetup(VAreaRoutes, true, [VRole]);
    const VFixture = TestBed.createComponent(CApp);
    const VElement = VFixture.nativeElement as HTMLElement;
    await VFixture.whenStable();
    const VButtons = VElement.querySelectorAll<HTMLButtonElement>('app-navbar button[app-button]');
    VButtons[VButtons.length - 1].click();
    await VFixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/account');
    const VShown = Array.from(VElement.querySelectorAll('app-navbar nav a')).map((VLink) =>
      VLink.textContent?.trim(),
    );
    expect(VShown).toEqual(VLinks);
    expect(VElement.querySelector('app-sidebar') !== null).toBe(VSidebar);
  });

  it('scrolls to top on path changes but keeps scroll position on query-param changes', async () => {
    FSetup([
      { path: '', component: CEmptyPage },
      { path: 'events/:id', component: CEmptyPage },
    ]);
    const VScroller = TestBed.inject(ViewportScroller);
    const VScrollSpy = vi.spyOn(VScroller, 'scrollToPosition').mockImplementation(() => undefined);
    const VFixture = TestBed.createComponent(CApp);
    const VRouter = TestBed.inject(Router);
    await VFixture.whenStable();

    await VRouter.navigateByUrl('/?category=Concert');
    await VFixture.whenStable();
    expect(VScrollSpy).not.toHaveBeenCalled();

    await VRouter.navigateByUrl('/events/event-1');
    await VFixture.whenStable();
    expect(VScrollSpy).toHaveBeenCalledWith([0, 0]);
  });
});
