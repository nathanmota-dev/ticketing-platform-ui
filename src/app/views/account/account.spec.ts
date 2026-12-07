import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NEVER, Observable, of, Subject, throwError } from 'rxjs';
import { IUpdateProfileRequest } from '../../core/interfaces/auth/update-profile-request';
import { IAppError } from '../../core/interfaces/common/app-error';
import { TRole } from '../../core/interfaces/user/role';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CAccount } from './account';

describe('CAccount', () => {
  async function FSetup(
    VRoles: TRole[],
    VLogout = vi.fn(() => NEVER),
    VUpdateProfile?: ReturnType<typeof vi.fn<(VRequest: IUpdateProfileRequest) => Observable<IUser>>>,
  ) {
    const VUser = signal<IUser | null>({
      id: '1',
      name: 'Maria Silva',
      email: 'maria@example.com',
      roles: VRoles,
      createdAt: '2026-12-01T12:00:00Z',
      updatedAt: '2026-12-01T12:00:00Z',
    });
    const VUpdate =
      VUpdateProfile ??
      vi.fn((VRequest: IUpdateProfileRequest) => {
        const VUpdated: IUser = {
          ...(VUser() as IUser),
          name: VRequest.name,
          email: VRequest.email,
        };
        VUser.set(VUpdated);
        return of(VUpdated);
      });

    TestBed.configureTestingModule({
      providers: [
        {
          provide: CAuthFacade,
          useValue: {
            VCurrentUser: VUser,
            VRoles: signal(VRoles),
            MLogout: VLogout,
            MUpdateProfile: VUpdate,
          },
        },
      ],
    });
    const VFixture = TestBed.createComponent(CAccount);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FFindButton = (VLabel: string) =>
      Array.from(VElement.querySelectorAll('button')).find(
        (VButton) => VButton.textContent?.trim() === VLabel,
      ) as HTMLButtonElement | undefined;
    const FType = (VId: string, VValue: string) => {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    };
    return { VFixture, VElement, VUser, VLogout, VUpdate, FFindButton, FType };
  }

  it('shows the details and the roles of the user', async () => {
    const { VElement } = await FSetup(['customer', 'organizer']);
    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('My Account');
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
    const { VFixture, VLogout, FFindButton } = await FSetup([VRole]);
    const VLogoutButton = FFindButton('Log out')!;
    VLogoutButton.click();
    VLogoutButton.click();
    await VFixture.whenStable();
    expect(VLogout).toHaveBeenCalledExactlyOnceWith(VPath);
    expect(VLogoutButton.disabled).toBe(true);
  });

  it('frees the logout button when the logout fails', async () => {
    const { VFixture, FFindButton } = await FSetup(
      ['admin'],
      vi.fn(() => throwError(() => new Error())),
    );
    const VLogoutButton = FFindButton('Log out')!;
    VLogoutButton.click();
    await VFixture.whenStable();
    expect(VLogoutButton.disabled).toBe(false);
  });

  it('switches to edit profile mode with current values and returns on cancel', async () => {
    const { VFixture, VElement, VUpdate, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('Edit Profile');
    expect((VElement.querySelector('#account-name') as HTMLInputElement).value).toBe('Maria Silva');
    expect((VElement.querySelector('#account-email') as HTMLInputElement).value).toBe(
      'maria@example.com',
    );
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);

    FType('account-name', 'Maria Changed');
    await VFixture.whenStable();
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(true);

    FFindButton('Cancel')!.click();
    await VFixture.whenStable();

    expect(VUpdate).not.toHaveBeenCalled();
    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('My Account');
    expect(VElement.querySelector('h2')?.textContent).toBe('Maria Silva');
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  it('saves updated name and email and returns to view mode', async () => {
    const { VFixture, VElement, VUpdate, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    FType('account-name', 'Ana Pereira');
    FType('account-email', 'ana@example.com');
    await VFixture.whenStable();

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    expect(VUpdate).toHaveBeenCalledExactlyOnceWith({
      name: 'Ana Pereira',
      email: 'ana@example.com',
    });
    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('My Account');
    expect(VElement.querySelector('h2')?.textContent).toBe('Ana Pereira');
    expect(VElement.textContent).toContain('ana@example.com');
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  it('sends password and currentPassword when changing password', async () => {
    const { VFixture, VElement, VUpdate, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    FType('account-current-password', 'old-secret-1');
    FType('account-new-password', 'new-secret-2');
    FType('account-confirm-password', 'new-secret-2');
    await VFixture.whenStable();

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    expect(VUpdate).toHaveBeenCalledExactlyOnceWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      currentPassword: 'old-secret-1',
      password: 'new-secret-2',
    });
  });

  it('validates invalid fields locally without calling the API', async () => {
    const { VFixture, VElement, VUpdate, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    FType('account-name', '   ');
    FType('account-email', 'bad-email');
    FType('account-new-password', '123');
    await VFixture.whenStable();

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    expect(VUpdate).not.toHaveBeenCalled();
    expect(VElement.textContent).toContain('Enter your name.');
    expect(VElement.textContent).toContain('Enter a valid email.');
    expect(VElement.textContent).toContain('Enter your current password to set a new one.');
    expect(VElement.textContent).toContain('Use 8 to 72 characters.');
    expect(VElement.textContent).toContain('Confirm your new password.');
  });

  it('shows password mismatch live while typing and clears once passwords match', async () => {
    const { VFixture, VElement, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    FType('account-new-password', 'new-secret-2');
    FType('account-confirm-password', 'new-secret');
    await VFixture.whenStable();

    expect(VElement.querySelector('#account-confirm-password-error')?.textContent?.trim()).toBe(
      'Passwords do not match.',
    );

    FType('account-confirm-password', 'new-secret-2');
    await VFixture.whenStable();

    expect(VElement.querySelector('#account-confirm-password-error')).toBeNull();
  });

  it('validates email on blur and clears once corrected', async () => {
    const { VFixture, VElement, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    FType('account-email', 'not-an-email');
    await VFixture.whenStable();
    expect(VElement.querySelector('#account-email-error')).toBeNull();

    (VElement.querySelector('#account-email') as HTMLInputElement).dispatchEvent(new Event('blur'));
    await VFixture.whenStable();
    expect(VElement.querySelector('#account-email-error')?.textContent?.trim()).toBe(
      'Enter a valid email.',
    );

    FType('account-email', 'maria@example.com');
    await VFixture.whenStable();
    expect(VElement.querySelector('#account-email-error')).toBeNull();
  });

  it('marks profile fields required and marks password fields required only when changing password', async () => {
    const { VFixture, VElement, FFindButton, FType } = await FSetup(['customer']);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    expect(VElement.querySelector('label[for="account-name"]')?.textContent?.trim()).toBe('Name *');
    expect(VElement.querySelector('label[for="account-email"]')?.textContent?.trim()).toBe(
      'Email *',
    );
    expect(
      VElement.querySelector('label[for="account-current-password"]')?.textContent?.trim(),
    ).toBe('Current password');

    FType('account-new-password', 'new-secret');
    await VFixture.whenStable();

    expect(
      VElement.querySelector('label[for="account-current-password"]')?.textContent?.trim(),
    ).toBe('Current password *');
    expect(VElement.querySelector('label[for="account-new-password"]')?.textContent?.trim()).toBe(
      'New password *',
    );
    expect(
      VElement.querySelector('label[for="account-confirm-password"]')?.textContent?.trim(),
    ).toBe('Confirm new password *');
  });

  it('ignores repeated submits while saving', async () => {
    const VPending = new Subject<IUser>();
    const VUpdate = vi.fn(() => VPending.asObservable());
    const { VFixture, VElement, FFindButton } = await FSetup(['customer'], undefined, VUpdate);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    const VForm = VElement.querySelector('form') as HTMLFormElement;
    VForm.dispatchEvent(new Event('submit'));
    VForm.dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    expect(VUpdate).toHaveBeenCalledTimes(1);
    expect(FFindButton('Cancel')!.disabled).toBe(true);
  });

  it('shows inline API errors for InvalidCurrentPassword and EmailAlreadyInUse', async () => {
    const VWrongPasswordError: IAppError = {
      status: 400,
      code: 'InvalidCurrentPassword',
      message: 'Current password is missing or incorrect.',
    };
    const VEmailError: IAppError = {
      status: 409,
      code: 'EmailAlreadyInUse',
      message: 'Email is already in use.',
    };
    const VUpdate = vi
      .fn<(VRequest: IUpdateProfileRequest) => Observable<IUser>>()
      .mockReturnValueOnce(throwError(() => VWrongPasswordError))
      .mockReturnValueOnce(throwError(() => VEmailError));

    const { VFixture, VElement, FFindButton, FType } = await FSetup(
      ['customer'],
      undefined,
      VUpdate,
    );

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    FType('account-current-password', 'wrong-pass');
    FType('account-new-password', 'new-secret-2');
    FType('account-confirm-password', 'new-secret-2');
    await VFixture.whenStable();

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();
    expect(VElement.textContent).toContain('Current password is missing or incorrect.');
    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('Edit Profile');

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();
    expect(VElement.textContent).toContain('Email is already in use.');
  });

  it('shows a form alert for unexpected API errors', async () => {
    const VServerError: IAppError = {
      status: 500,
      code: 'InternalError',
      message: 'Something went wrong. Please try again.',
    };
    const VUpdate = vi.fn(() => throwError(() => VServerError));
    const { VFixture, VElement, FFindButton } = await FSetup(['customer'], undefined, VUpdate);

    FFindButton('Edit profile')!.click();
    await VFixture.whenStable();

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    expect(VElement.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('shows no account once the session is cleared', async () => {
    const { VFixture, VElement, VUser } = await FSetup(['customer']);
    VUser.set(null);
    await VFixture.whenStable();
    expect(VElement.querySelector('button')).toBeNull();
  });
});
