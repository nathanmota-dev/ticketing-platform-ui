import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { IUser } from '../../../core/interfaces/user/user';
import { CAuthFacade } from '../../../core/services/auth-facade';
import { CLoginForm } from './login-form';

// Validation and API errors are covered by the login page, which renders this form.
describe('CLoginForm', () => {
  async function FSetup() {
    const VResponse = new Subject<IUser>();
    const VLogin = vi.fn(() => VResponse);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CAuthFacade, useValue: { MLogin: VLogin } }],
    });
    const VFixture = TestBed.createComponent(CLoginForm);
    VFixture.componentRef.setInput('registerPath', '/organizer/register');
    VFixture.componentRef.setInput('returnUrl', '/organizer/venues');
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VLoggedIn = vi.fn();
    VFixture.componentInstance.VLoggedIn.subscribe(VLoggedIn);

    for (const [VId, VValue] of [
      ['login-email', 'maria@example.com'],
      ['login-password', 's3nha-forte'],
    ]) {
      const VInput = VElement.querySelector(`#${VId}`) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    }
    const FSubmit = () => VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
    return { VFixture, VElement, VResponse, VLogin, VLoggedIn, FSubmit };
  }

  it('keeps the return url in the sign up link', async () => {
    const { VElement } = await FSetup();
    expect(VElement.querySelector('a')?.getAttribute('href')).toBe(
      '/organizer/register?returnUrl=%2Forganizer%2Fvenues',
    );
  });

  it('logs in once on repeated submits and emits the user', async () => {
    const { VResponse, VLogin, VLoggedIn, FSubmit } = await FSetup();
    FSubmit();
    FSubmit();
    expect(VLogin).toHaveBeenCalledTimes(1);

    const VUser = { id: '1', roles: ['organizer'] } as IUser;
    VResponse.next(VUser);
    expect(VLoggedIn).toHaveBeenCalledWith(VUser);
  });

  it('ignores an answer that arrives after the person left the page', async () => {
    const { VFixture, VResponse, VLoggedIn, FSubmit } = await FSetup();
    FSubmit();
    VFixture.destroy();
    expect(() => VResponse.next({ id: '1' } as IUser)).not.toThrow();
    expect(VLoggedIn).not.toHaveBeenCalled();
  });
});
