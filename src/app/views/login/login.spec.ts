import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CLogin } from './login';

describe('CLogin', () => {
  async function FSetup(VLogin = vi.fn(() => of({ roles: ['customer'] }))) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CAuthFacade, useValue: { MLogin: VLogin } }],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CLogin);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const FType = (VId: string, VValue: string) => {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    };
    const FSubmit = async () => {
      VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
      await VFixture.whenStable();
    };
    const FText = (VSelector: string) => VElement.querySelector(VSelector)?.textContent?.trim();
    return { VElement, VLogin, VNavigate, FType, FSubmit, FText };
  }

  it('renders the email and password fields and the sign up link', async () => {
    const { VElement, FText } = await FSetup();
    expect(FText('h1')).toBe('Log In');
    expect(FText('label[for="login-email"]')).toBe('Email *');
    expect(FText('label[for="login-password"]')).toBe('Password *');
    expect(VElement.querySelector('a[href="/register"]')?.textContent).toContain('Sign Up');
  });

  it('checks the fields before calling the API', async () => {
    const { VLogin, FType, FSubmit, FText } = await FSetup();
    FType('login-email', 'maria');
    await FSubmit();

    expect(FText('#login-email-error')).toBe('Enter a valid email.');
    expect(FText('#login-password-error')).toBe('Enter your password.');
    expect(VLogin).not.toHaveBeenCalled();

    FType('login-email', 'maria@example.com');
    await FSubmit();
    expect(FText('#login-email-error')).toBeUndefined();
  });

  it('validates email on blur and clears once corrected', async () => {
    const { VElement, FType, FText } = await FSetup();
    FType('login-email', 'bad');
    expect(FText('#login-email-error')).toBeUndefined();

    (VElement.querySelector('#login-email') as HTMLInputElement).dispatchEvent(new Event('blur'));
    await new Promise((VResolve) => setTimeout(VResolve, 0));
    expect(FText('#login-email-error')).toBe('Enter a valid email.');
  });

  it('logs a customer in and goes home', async () => {
    const { VLogin, VNavigate, FType, FSubmit } = await FSetup();
    FType('login-email', ' maria@example.com ');
    FType('login-password', 's3nha-forte');
    await FSubmit();

    expect(VLogin).toHaveBeenCalledWith({ email: 'maria@example.com', password: 's3nha-forte' });
    expect(VNavigate).toHaveBeenCalledWith('/home');
  });

  it.each([
    ['organizer', '/organizer/events'],
    ['admin', '/admin'],
  ])('sends an %s to %s', async (VRole, VPath) => {
    const { VNavigate, FType, FSubmit } = await FSetup(vi.fn(() => of({ roles: [VRole] })));
    FType('login-email', 'maria@example.com');
    FType('login-password', 's3nha-forte');
    await FSubmit();

    expect(VNavigate).toHaveBeenCalledWith(VPath);
  });

  it('shows wrong credentials under the password', async () => {
    const VError: IAppError = {
      status: 401,
      code: 'InvalidCredentials',
      message: 'Email or password is incorrect.',
    };
    const { FType, FSubmit, FText } = await FSetup(vi.fn(() => throwError(() => VError)));
    FType('login-email', 'maria@example.com');
    FType('login-password', 'errada123');
    await FSubmit();

    expect(FText('#login-password-error')).toBe('Email or password is incorrect.');
  });

  it('shows any other failure above the button', async () => {
    const VError: IAppError = {
      status: 0,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const { FType, FSubmit, FText } = await FSetup(vi.fn(() => throwError(() => VError)));
    FType('login-email', 'maria@example.com');
    FType('login-password', 's3nha-forte');
    await FSubmit();

    expect(FText('[role="alert"]')).toBe('Something went wrong. Please try again.');
  });
});
