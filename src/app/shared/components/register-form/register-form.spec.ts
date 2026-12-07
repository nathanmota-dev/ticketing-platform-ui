import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { IUser } from '../../../core/interfaces/user/user';
import { CAuthFacade } from '../../../core/services/auth-facade';
import { CRegisterForm } from './register-form';

// Validation and API errors are covered by the register page, which renders this form.
describe('CRegisterForm', () => {
  async function FSetup(VRole?: 'customer' | 'organizer') {
    const VResponse = new Subject<IUser>();
    const VRegister = vi.fn((_VRequest: unknown) => of({}));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CAuthFacade, useValue: { MRegister: VRegister, MLogin: () => VResponse } },
      ],
    });
    const VFixture = TestBed.createComponent(CRegisterForm);
    VFixture.componentRef.setInput('loginPath', '/organizer/login');
    VFixture.componentRef.setInput('role', VRole);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VRegistered = vi.fn();
    VFixture.componentInstance.VRegistered.subscribe(VRegistered);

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
    const FSubmit = () => VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
    return { VFixture, VElement, VResponse, VRegister, VRegistered, FSubmit };
  }

  it('sends the role of the page and emits the logged-in user', async () => {
    const { VElement, VResponse, VRegister, VRegistered, FSubmit } = await FSetup('organizer');
    expect(VElement.querySelector('a')?.getAttribute('href')).toBe('/organizer/login');
    FSubmit();
    FSubmit();

    expect(VRegister).toHaveBeenCalledExactlyOnceWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 's3nha-forte',
      role: 'organizer',
    });
    const VUser = { id: '1', roles: ['organizer'] } as IUser;
    VResponse.next(VUser);
    expect(VRegistered).toHaveBeenCalledWith(VUser);
  });

  it('leaves the role out of the request when the page sets none', async () => {
    const { VRegister, FSubmit } = await FSetup();
    FSubmit();
    expect(VRegister.mock.calls[0][0]).not.toHaveProperty('role');
  });

  it('ignores an answer that arrives after the person left the page', async () => {
    const { VFixture, VResponse, VRegistered, FSubmit } = await FSetup('organizer');
    FSubmit();
    VFixture.destroy();
    expect(() => VResponse.next({ id: '1' } as IUser)).not.toThrow();
    expect(VRegistered).not.toHaveBeenCalled();
  });
});
