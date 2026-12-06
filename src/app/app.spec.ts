import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { CApp } from './app';

@Component({ template: '' })
class CEmptyPage {}

describe('CApp', () => {
  it('renders the navbar, the router outlet and the footer', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(CApp);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('app-navbar')).not.toBeNull();
    expect(VElement.querySelector('main router-outlet')).not.toBeNull();
    expect(VElement.querySelector('app-footer')).not.toBeNull();
  });

  it('shows the organizer navbar on the organizer pages', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'organizer/events', component: CEmptyPage },
          { path: '', component: CEmptyPage },
        ]),
      ],
    });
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
});
