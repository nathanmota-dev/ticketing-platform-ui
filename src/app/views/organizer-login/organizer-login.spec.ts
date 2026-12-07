import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { TRole } from '../../core/interfaces/user/role';
import { CAuthFacade } from '../../core/services/auth-facade';
import { COrganizerLogin } from './organizer-login';

describe('COrganizerLogin', () => {
  async function FSubmitAs(VRoles: TRole[], VReturnUrl?: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CAuthFacade, useValue: { MLogin: () => of({ roles: VRoles }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap(VReturnUrl ? { returnUrl: VReturnUrl } : {}),
            },
          },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(COrganizerLogin);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    for (const [VId, VValue] of [
      ['login-email', 'maria@example.com'],
      ['login-password', 's3nha-forte'],
    ]) {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    }
    VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
    await VFixture.whenStable();
    return { VElement, VNavigate };
  }

  it('sends an organizer to their events', async () => {
    const { VElement, VNavigate } = await FSubmitAs(['organizer']);
    expect(VElement.querySelector('h1')?.textContent).toBe('Organizer Log In');
    expect(VElement.querySelector('a[href="/organizer/register"]')).not.toBeNull();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events');
  });

  it('sends an organizer back to the page they tried to open', async () => {
    const { VNavigate } = await FSubmitAs(['organizer'], '/organizer/venues');
    expect(VNavigate).toHaveBeenCalledWith('/organizer/venues');
  });

  it('sends a customer to the page that explains they need an organizer account', async () => {
    const { VNavigate } = await FSubmitAs(['customer'], '/organizer/venues');
    expect(VNavigate).toHaveBeenCalledWith('/create-event');
  });
});
