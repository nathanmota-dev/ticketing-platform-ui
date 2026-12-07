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

  it('renders the navbar, the router outlet and the footer', async () => {
    FSetup();
    const VFixture = TestBed.createComponent(CApp);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('app-navbar')).not.toBeNull();
    expect(VElement.querySelector('main router-outlet')).not.toBeNull();
    expect(VElement.querySelector('app-footer')).not.toBeNull();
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

  it.each([
    [['admin'], '/admin'],
    [['organizer'], '/organizer/events'],
    [['customer'], '/home'],
  ] as const)('opens the landing page of %j from My Account', async (VRoleList, VPath) => {
    FSetup(VAreaRoutes, true, [...VRoleList]);
    const VFixture = TestBed.createComponent(CApp);
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await VFixture.whenStable();
    const VButtons = (VFixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
      'app-navbar button[app-button]',
    );
    VButtons[VButtons.length - 1].click();
    expect(VNavigate).toHaveBeenCalledWith(VPath);
  });
});
