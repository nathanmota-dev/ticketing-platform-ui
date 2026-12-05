import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { CAuthFacade } from './core/services/auth-facade';
import { VAppRoutes } from './app.routes';
import { CEvents } from './views/events/events';
import { CLogin } from './views/login/login';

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
});
