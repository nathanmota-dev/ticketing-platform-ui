import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CApp } from './app';

describe('CApp', () => {
  it('renders the router outlet', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(CApp);
    await VFixture.whenStable();
    expect(VFixture.nativeElement.querySelector('router-outlet')).not.toBeNull();
  });
});
