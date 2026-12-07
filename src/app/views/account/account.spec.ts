import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NEVER, throwError } from 'rxjs';
import { TRole } from '../../core/interfaces/user/role';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CAccount } from './account';

describe('CAccount', () => {
  async function FSetup(VRoles: TRole[], VLogout = vi.fn(() => NEVER)) {
    const VUser = signal<IUser | null>({
      id: '1',
      name: 'Maria Silva',
      email: 'maria@example.com',
      roles: VRoles,
      createdAt: '2026-12-01T12:00:00Z',
      updatedAt: '2026-12-01T12:00:00Z',
    });
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: VUser, VRoles: signal(VRoles), MLogout: VLogout },
        },
      ],
    });
    const VFixture = TestBed.createComponent(CAccount);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VButton = VElement.querySelector('button') as HTMLButtonElement;
    return { VFixture, VElement, VButton, VUser, VLogout };
  }

  it('shows the details and the roles of the user', async () => {
    const { VElement } = await FSetup(['customer', 'organizer']);
    expect(VElement.querySelector('h2')?.textContent).toBe('Maria Silva');
    expect(VElement.textContent).toContain('maria@example.com');
    expect(VElement.querySelector('time')?.textContent?.trim()).toBe('December 1, 2026');
    const VBadges = Array.from(VElement.querySelectorAll('app-badge')).map((VBadge) =>
      VBadge.textContent?.trim(),
    );
    expect(VBadges).toEqual(['Organizer', 'Customer']);
  });

  it.each<[TRole, string]>([
    ['customer', '/login'],
    ['organizer', '/organizer/login'],
    ['admin', '/login'],
  ])('logs an %s out to %s, once', async (VRole, VPath) => {
    const { VFixture, VButton, VLogout } = await FSetup([VRole]);
    VButton.click();
    VButton.click();
    await VFixture.whenStable();
    expect(VLogout).toHaveBeenCalledExactlyOnceWith(VPath);
    expect(VButton.disabled).toBe(true);
  });

  it('frees the button when the logout fails', async () => {
    const { VFixture, VButton } = await FSetup(
      ['admin'],
      vi.fn(() => throwError(() => new Error())),
    );
    VButton.click();
    await VFixture.whenStable();
    expect(VButton.disabled).toBe(false);
  });

  it('shows no account once the session is cleared', async () => {
    const { VFixture, VElement, VUser } = await FSetup(['customer']);
    VUser.set(null);
    await VFixture.whenStable();
    expect(VElement.querySelector('button')).toBeNull();
  });
});
