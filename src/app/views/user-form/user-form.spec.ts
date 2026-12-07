import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { Observable, of, Subject, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CToastService } from '../../core/services/toast-service';
import { CUserFacade } from '../../core/services/user-facade';
import { CUserForm } from './user-form';

const VMaria: IUser = {
  id: 'u2',
  name: 'Maria Silva',
  email: 'maria@example.com',
  roles: ['customer'],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

interface IFacadeMock {
  MGet?: (VId: string) => Observable<IUser>;
  MCreate?: ReturnType<typeof vi.fn>;
  MUpdateWithRoles?: ReturnType<typeof vi.fn>;
}

describe('CUserForm', () => {
  async function FSetup(VId: string | null = null, VFacade: IFacadeMock = {}) {
    const VFacadeMock = {
      MGet: vi.fn(() => of(VMaria)),
      MCreate: vi.fn(() => of(VMaria)),
      MUpdateWithRoles: vi.fn(() => of(VMaria)),
      ...VFacade,
    };
    const VClearSession = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CUserFacade, useValue: VFacadeMock },
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: signal({ id: 'me' }), MClearSession: VClearSession },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(VId ? { id: VId } : {}) } },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VInfoToast = vi.spyOn(TestBed.inject(CToastService), 'MInfo').mockReturnValue('info');
    const VFixture = TestBed.createComponent(CUserForm);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FType = (VId: string, VValue: string) => {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    };
    const FSubmit = async () => {
      (VElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
      await VFixture.whenStable();
    };
    const FText = (VSelector: string) => VElement.querySelector(VSelector)?.textContent?.trim();
    return {
      VFixture,
      VElement,
      VFacadeMock,
      VNavigate,
      VClearSession,
      VInfoToast,
      FType,
      FSubmit,
      FText,
    };
  }

  it('shows every missing field and sends nothing', async () => {
    const { VFacadeMock, FType, FSubmit, FText, VElement } = await FSetup();
    (VElement.querySelector('#role-customer') as HTMLInputElement).click();
    FType('user-name', '  ');
    await FSubmit();
    expect(FText('#user-name-error')).toBe('Enter the name.');
    expect(FText('#user-email-error')).toBe('Enter the email.');
    expect(FText('#user-password-error')).toBe('Enter a password.');
    expect(FText('#role-picker-error')).toBe('Choose at least one role.');
    expect(VFacadeMock.MCreate).not.toHaveBeenCalled();
  });

  it('creates a user once, even with a double click, and goes back to the list', async () => {
    const VResult = new Subject<IUser>();
    const { VFixture, VElement, VFacadeMock, VNavigate, FType } = await FSetup(null, {
      MCreate: vi.fn(() => VResult),
    });
    FType('user-name', ' Maria Silva ');
    FType('user-email', 'maria@example.com');
    FType('user-password', 's3nha-forte');
    (VElement.querySelector('#role-organizer') as HTMLInputElement).click();
    const VSubmit = VElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    VSubmit.click();
    VSubmit.click();
    await VFixture.whenStable();
    expect(VFacadeMock.MCreate).toHaveBeenCalledTimes(1);
    expect(VFacadeMock.MCreate).toHaveBeenCalledWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 's3nha-forte',
      roles: ['organizer', 'customer'],
    });

    VResult.next(VMaria);
    VResult.complete();
    expect(VNavigate).toHaveBeenCalledWith('/admin/users');
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  it('shows a taken email under the email field', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'EmailAlreadyInUse',
      message: 'Email is already in use.',
    };
    const { FType, FSubmit, FText, VNavigate } = await FSetup(null, {
      MCreate: vi.fn(() => throwError(() => VError)),
    });
    FType('user-name', 'Maria Silva');
    FType('user-email', 'maria@example.com');
    FType('user-password', 's3nha-forte');
    await FSubmit();
    expect(FText('#user-email-error')).toBe('Email is already in use.');
    expect(VNavigate).not.toHaveBeenCalled();
  });

  it('shows the API field errors next to their fields', async () => {
    const VError: IAppError = {
      status: 400,
      code: 'InvalidParameters',
      message: 'One or more fields are invalid.',
      errors: { email: ['The Email field is not a valid e-mail address.'] },
    };
    const { FType, FSubmit, FText } = await FSetup(null, {
      MCreate: vi.fn(() => throwError(() => VError)),
    });
    FType('user-name', 'Maria Silva');
    FType('user-email', 'maria@example.com');
    FType('user-password', 's3nha-forte');
    await FSubmit();
    expect(FText('#user-email-error')).toBe('The Email field is not a valid e-mail address.');
  });

  it('cancels without sending the form', async () => {
    const { VElement, VFacadeMock, VNavigate } = await FSetup();
    const VCancel = Array.from(VElement.querySelectorAll('button')).find(
      (VButton) => VButton.textContent?.trim() === 'Cancel',
    ) as HTMLButtonElement;
    VCancel.click();
    expect(VNavigate).toHaveBeenCalledWith('/admin/users');
    expect(VFacadeMock.MCreate).not.toHaveBeenCalled();
  });

  it('loads a user, keeps the password when it is left empty, and saves only changed roles', async () => {
    const { VElement, VFacadeMock, VNavigate, FType, FSubmit, VFixture } = await FSetup('u2');
    expect(VFacadeMock.MGet).toHaveBeenCalledWith('u2');
    expect((VElement.querySelector('#user-name') as HTMLInputElement).value).toBe('Maria Silva');
    expect((VElement.querySelector('#user-password') as HTMLInputElement).value).toBe('');
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);

    FType('user-name', 'Maria S.');
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(true);
    await FSubmit();
    expect(VFacadeMock.MUpdateWithRoles).toHaveBeenLastCalledWith(
      'u2',
      { name: 'Maria S.', email: 'maria@example.com' },
      null,
    );
    expect(VNavigate).toHaveBeenCalledWith('/admin/users');
  });

  it('sends the new roles when they changed', async () => {
    const { VElement, VFacadeMock, FSubmit } = await FSetup('u2');
    (VElement.querySelector('#role-admin') as HTMLInputElement).click();
    await FSubmit();
    expect(VFacadeMock.MUpdateWithRoles).toHaveBeenLastCalledWith(
      'u2',
      { name: 'Maria Silva', email: 'maria@example.com' },
      ['admin', 'customer'],
    );
  });

  it('says the user was not found', async () => {
    const VError: IAppError = {
      status: 404,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const { FText, VElement } = await FSetup('nope', { MGet: () => throwError(() => VError) });
    expect(FText('[role="alert"] p')).toBe('User not found.');
    expect(VElement.querySelector('form')).toBeNull();
  });

  it('shows why the save failed, such as the last admin', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'LastAdmin',
      message: 'The platform needs at least one admin.',
    };
    const { VElement, FSubmit, FText } = await FSetup('u2', {
      MUpdateWithRoles: vi.fn(() => throwError(() => VError)),
    });
    (VElement.querySelector('#role-customer') as HTMLInputElement).click();
    (VElement.querySelector('#role-organizer') as HTMLInputElement).click();
    await FSubmit();
    expect(FText('aside [role="alert"]')).toBe('The platform needs at least one admin.');
    expect((VElement.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(
      false,
    );
  });

  it('locks the roles of the admin editing themselves and signs them out after saving', async () => {
    const VMe: IUser = { ...VMaria, id: 'me', roles: ['admin'] };
    const { VElement, VFacadeMock, VNavigate, VClearSession, VInfoToast, FType, FSubmit } =
      await FSetup('me', {
        MGet: () => of(VMe),
      });
    expect(VElement.querySelector('#role-admin')?.matches(':disabled')).toBe(true);
    expect(VElement.querySelector('[role="note"]')?.textContent).toContain('Saving signs you out');

    FType('user-name', 'New Name');
    await FSubmit();
    expect(VFacadeMock.MUpdateWithRoles).toHaveBeenCalledWith(
      'me',
      { name: 'New Name', email: 'maria@example.com' },
      null,
    );
    expect(VClearSession).toHaveBeenCalled();
    expect(VInfoToast).toHaveBeenCalledWith('Please log in again with your updated details.');
    expect(VNavigate).toHaveBeenCalledWith('/login');
  });

  it('goes back to the list with the search and page the admin came from', async () => {
    history.replaceState({ listUrl: '/admin/users?search=maria&page=2' }, '');
    try {
      const { VElement, VNavigate, FSubmit } = await FSetup('u2');
      expect(VElement.querySelector('header a')?.getAttribute('href')).toBe(
        '/admin/users?search=maria&page=2',
      );
      await FSubmit();
      expect(VNavigate).toHaveBeenCalledWith('/admin/users?search=maria&page=2');
    } finally {
      history.replaceState(null, '');
    }
  });

  it('ignores a list URL that is not the users list', async () => {
    history.replaceState({ listUrl: 'https://evil.example.com' }, '');
    try {
      const { VNavigate, FSubmit } = await FSetup('u2');
      await FSubmit();
      expect(VNavigate).toHaveBeenCalledWith('/admin/users');
    } finally {
      history.replaceState(null, '');
    }
  });
});
