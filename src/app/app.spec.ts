import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CApp } from './app';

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
});
