import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CCreateEvent } from './create-event';

describe('CCreateEvent', () => {
  async function FSetup(VUser: Partial<IUser> | null) {
    const VLogout = vi.fn(() => of(undefined));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: signal(VUser), MLogout: VLogout },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CCreateEvent);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VButton = VElement.querySelector('button') as HTMLButtonElement;
    return { VElement, VButton, VLogout, VNavigate };
  }

  it('takes a visitor to the organizer sign up or login', async () => {
    const { VElement, VButton, VNavigate } = await FSetup(null);
    expect(VElement.querySelector('a[href="/organizer/login"]')).not.toBeNull();
    expect(VButton.textContent?.trim()).toBe('Get started');
    VButton.click();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/register');
  });

  it('tells a customer they need another account and logs them out to create it', async () => {
    const { VElement, VButton, VLogout } = await FSetup({ email: 'maria@example.com' });
    expect(VElement.textContent).toContain('You need an organizer account');
    expect(VElement.textContent).toContain('maria@example.com');
    expect(VElement.textContent).not.toContain('Get started');
    VButton.click();
    expect(VLogout).toHaveBeenCalledWith('/organizer/register');
  });
});
