import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CRegister } from './register';

describe('CRegister', () => {
  async function FSetup(VRegister = vi.fn(() => of({}))) {
    const VLogin = vi.fn(() => of({}));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CAuthFacade, useValue: { MRegister: VRegister, MLogin: VLogin } },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CRegister);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const FType = (VId: string, VValue: string) => {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    };
    const FFill = () => {
      FType('register-name', 'Maria Silva');
      FType('register-email', 'maria@example.com');
      FType('register-password', 's3nha-forte');
      FType('register-confirm-password', 's3nha-forte');
    };
    const FBlur = async (VId: string) => {
      (VElement.querySelector(`#${VId}`) as HTMLInputElement).dispatchEvent(new Event('blur'));
      await VFixture.whenStable();
    };
    const FSubmit = async () => {
      VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
      await VFixture.whenStable();
    };
    const FText = (VSelector: string) => VElement.querySelector(VSelector)?.textContent?.trim();
    return { VFixture, VElement, VRegister, VLogin, VNavigate, FType, FFill, FBlur, FSubmit, FText };
  }

  it('renders name, email, password and confirm password, and the log in link', async () => {
    const { VElement, FText } = await FSetup();
    expect(FText('h1')).toBe('Sign Up');
    expect(FText('label[for="register-name"]')).toBe('Name *');
    expect(FText('label[for="register-email"]')).toBe('Email *');
    expect(FText('label[for="register-password"]')).toBe('Password *');
    expect(FText('label[for="register-confirm-password"]')).toBe('Confirm password *');
    expect(VElement.querySelector('a[href="/login"]')?.textContent).toContain('Log In');
  });

  it('validates email on blur and password confirmation live while typing', async () => {
    const { VFixture, FType, FBlur, FText } = await FSetup();
    FType('register-email', 'bad-email');
    await VFixture.whenStable();
    expect(FText('#register-email-error')).toBeUndefined();

    await FBlur('register-email');
    expect(FText('#register-email-error')).toBe('Enter a valid email.');

    FType('register-email', 'maria@example.com');
    await VFixture.whenStable();
    expect(FText('#register-email-error')).toBeUndefined();

    FType('register-password', 's3nha-forte');
    FType('register-confirm-password', 'outra');
    await VFixture.whenStable();
    expect(FText('#register-confirm-password-error')).toBe('Passwords do not match.');

    FType('register-confirm-password', 's3nha-forte');
    await VFixture.whenStable();
    expect(FText('#register-confirm-password-error')).toBeUndefined();
  });

  it('checks the fields before calling the API', async () => {
    const { VRegister, FType, FSubmit, FText } = await FSetup();
    FType('register-password', 'curta');
    await FSubmit();

    expect(FText('#register-name-error')).toBe('Enter your name.');
    expect(FText('#register-email-error')).toBe('Enter your email.');
    expect(FText('#register-password-error')).toBe('Use at least 8 characters.');
    expect(FText('#register-confirm-password-error')).toBe('Confirm your password.');
    expect(VRegister).not.toHaveBeenCalled();
  });

  it('creates the account, logs in and goes home', async () => {
    const { VRegister, VLogin, VNavigate, FFill, FSubmit } = await FSetup();
    FFill();
    await FSubmit();

    expect(VRegister).toHaveBeenCalledWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 's3nha-forte',
    });
    expect(VLogin).toHaveBeenCalledWith(
      { email: 'maria@example.com', password: 's3nha-forte' },
      true,
    );
    expect(VNavigate).toHaveBeenCalledWith('/home');
  });

  it('shows an email in use under the email field', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'EmailAlreadyInUse',
      message: 'Email is already in use.',
    };
    const { VLogin, FFill, FSubmit, FText } = await FSetup(vi.fn(() => throwError(() => VError)));
    FFill();
    await FSubmit();

    expect(FText('#register-email-error')).toBe('Email is already in use.');
    expect(VLogin).not.toHaveBeenCalled();
  });

  it('shows the API validation errors on each field', async () => {
    const VError: IAppError = {
      status: 400,
      code: 'InvalidParameters',
      message: 'One or more fields are invalid.',
      errors: { email: ['The Email field is not a valid e-mail address.'] },
    };
    const { FFill, FSubmit, FText } = await FSetup(vi.fn(() => throwError(() => VError)));
    FFill();
    await FSubmit();

    expect(FText('#register-email-error')).toBe('The Email field is not a valid e-mail address.');
  });
});
