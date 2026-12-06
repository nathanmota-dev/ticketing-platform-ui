import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { provideRouter, Router, Routes } from '@angular/router';
import { CApp } from './app';
import { CAuthFacade } from './core/services/auth-facade';

@Component({ template: '' })
class CEmptyPage {}

describe('CApp', () => {
  function FSetup(VRoutes: Routes = [], VAuthenticated = false) {
    const VIsAuthenticated = signal(VAuthenticated);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(VRoutes),
        {
          provide: CAuthFacade,
          useValue: { VIsAuthenticated },
        },
      ],
    });
    return { VIsAuthenticated };
  }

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
    expect(FLinks()).toEqual(['Events', 'My Bookings']);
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
});
