import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CButton } from '../../../core/components/button/button';
import { CInput } from '../../../core/components/input/input';
import { FFieldError } from '../../../core/erros/error-message-resolver';
import { TSignUpRole } from '../../../core/interfaces/auth/register-request';
import { IAppError } from '../../../core/interfaces/common/app-error';
import { IUser } from '../../../core/interfaces/user/user';
import { CAuthFacade } from '../../../core/services/auth-facade';

const VEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VPasswordMinLength = 8;
const VPasswordMaxLength = 72;

/** Name, email and password, used by the consumer and the organizer register. Emits the new user, already logged in. */
@Component({
  selector: 'app-register-form',
  imports: [CButton, CInput, RouterLink],
  templateUrl: './register-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class CRegisterForm {
  /** The Log In page of the same flow. */
  readonly VLoginPath = input.required<string>({ alias: 'loginPath' });
  /** Kept in the link to the other page, so switching between them doesn't lose it. */
  readonly VReturnUrl = input<string | null>(null, { alias: 'returnUrl' });
  /** The role of the new account. Set by the page, never by the person; without it, the API creates a customer. */
  readonly VRole = input<TSignUpRole | undefined>(undefined, { alias: 'role' });
  readonly VRegistered = output<IUser>({ alias: 'registered' });

  private readonly VAuth = inject(CAuthFacade);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VName = signal('');
  protected readonly VEmail = signal('');
  protected readonly VPassword = signal('');
  protected readonly VNameError = signal('');
  protected readonly VEmailError = signal('');
  protected readonly VPasswordError = signal('');
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);

  /** The API creates the account without logging in, so the form logs in right after. */
  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting() || !this.MValidate()) {
      return;
    }

    const VCredentials = { email: this.VEmail().trim(), password: this.VPassword() };
    const VRole = this.VRole();
    this.VSubmitting.set(true);
    this.VAuth.MRegister({
      name: this.VName().trim(),
      ...VCredentials,
      ...(VRole && { role: VRole }),
    })
      .pipe(switchMap(() => this.VAuth.MLogin(VCredentials, true)))
      .subscribe({
        next: (VUser) => {
          // The person may have left the page while waiting.
          if (!this.VDestroyRef.destroyed) {
            this.VRegistered.emit(VUser);
          }
        },
        error: (VError: IAppError) => {
          this.VSubmitting.set(false);
          this.MShowError(VError);
        },
      });
  }

  private MValidate(): boolean {
    const VEmail = this.VEmail().trim();
    const VPassword = this.VPassword();
    this.VNameError.set(this.VName().trim() ? '' : 'Enter your name.');
    this.VEmailError.set(
      !VEmail ? 'Enter your email.' : VEmailPattern.test(VEmail) ? '' : 'Enter a valid email.',
    );
    this.VPasswordError.set(
      VPassword.length < VPasswordMinLength
        ? `Use at least ${VPasswordMinLength} characters.`
        : VPassword.length > VPasswordMaxLength
          ? `Use at most ${VPasswordMaxLength} characters.`
          : '',
    );
    this.VFormError.set('');
    return !this.VNameError() && !this.VEmailError() && !this.VPasswordError();
  }

  private MShowError(VError: IAppError): void {
    if (VError.code === 'EmailAlreadyInUse') {
      this.VEmailError.set(VError.message);
    } else if (VError.code === 'InvalidParameters' && VError.errors) {
      this.VNameError.set(FFieldError(VError, 'name'));
      this.VEmailError.set(FFieldError(VError, 'email'));
      this.VPasswordError.set(FFieldError(VError, 'password'));
    } else {
      this.VFormError.set(VError.message);
    }
  }
}
