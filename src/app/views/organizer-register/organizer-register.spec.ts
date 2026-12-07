import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { TRole } from '../../core/interfaces/user/role';
import { CAuthFacade } from '../../core/services/auth-facade';
import { COrganizerRegister } from './organizer-register';

describe('COrganizerRegister', () => {
  async function FSubmitAs(VRoles: TRole[], VReturnUrl?: string) {
    const VRegister = vi.fn(() => of({}));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CAuthFacade,
          useValue: { MRegister: VRegister, MLogin: () => of({ roles: VRoles }) },
        },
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
    const VFixture = TestBed.createComponent(COrganizerRegister);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    for (const [VId, VValue] of [
      ['register-name', 'Maria Silva'],
      ['register-email', 'maria@example.com'],
      ['register-password', 's3nha-forte'],
      ['register-confirm-password', 's3nha-forte'],
    ]) {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    }
    VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
    await VFixture.whenStable();
    return { VElement, VNavigate, VRegister };
  }

  it('creates an organizer account and opens their events', async () => {
    const { VElement, VNavigate, VRegister } = await FSubmitAs(['organizer']);
    expect(VElement.querySelector('h1')?.textContent).toBe('Organizer Sign Up');
    expect(VElement.querySelector('a[href="/organizer/login"]')).not.toBeNull();
    expect(VRegister).toHaveBeenCalledWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 's3nha-forte',
      role: 'organizer',
    });
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events');
  });

  it('goes back to the page the person tried to open', async () => {
    const { VNavigate } = await FSubmitAs(['organizer'], '/organizer/venues');
    expect(VNavigate).toHaveBeenCalledWith('/organizer/venues');
  });
});
