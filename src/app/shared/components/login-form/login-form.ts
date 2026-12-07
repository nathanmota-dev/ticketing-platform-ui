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
import { CButton } from '../../../core/components/button/button';
import { CInput } from '../../../core/components/input/input';
import { FFieldError } from '../../../core/erros/error-message-resolver';
import { IAppError } from '../../../core/interfaces/common/app-error';
import { IUser } from '../../../core/interfaces/user/user';
import { CAuthFacade } from '../../../core/services/auth-facade';

const VEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email and password, used by the consumer and the organizer login. Logs in and emits the user; the page picks where to go. */
@Component({
  selector: 'app-login-form',
  imports: [CButton, CInput, RouterLink],
  templateUrl: './login-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class CLoginForm {
  /** The Sign Up page of the same flow. */
  readonly VRegisterPath = input.required<string>({ alias: 'registerPath' });
  /** Kept in the link to the other page, so switching between them doesn't lose it. */
  readonly VReturnUrl = input<string | null>(null, { alias: 'returnUrl' });
  readonly VLoggedIn = output<IUser>({ alias: 'loggedIn' });

  private readonly VAuth = inject(CAuthFacade);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VEmail = signal('');
  protected readonly VPassword = signal('');
  protected readonly VEmailError = signal('');
  protected readonly VPasswordError = signal('');
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting() || !this.MValidate()) {
      return;
    }

    this.VSubmitting.set(true);
    this.VAuth.MLogin({ email: this.VEmail().trim(), password: this.VPassword() }).subscribe({
      next: (VUser) => {
        // The person may have left the page while waiting.
        if (!this.VDestroyRef.destroyed) {
          this.VLoggedIn.emit(VUser);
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
    this.VEmailError.set(
      !VEmail ? 'Enter your email.' : VEmailPattern.test(VEmail) ? '' : 'Enter a valid email.',
    );
    this.VPasswordError.set(this.VPassword() ? '' : 'Enter your password.');
    this.VFormError.set('');
    return !this.VEmailError() && !this.VPasswordError();
  }

  private MShowError(VError: IAppError): void {
    if (VError.code === 'InvalidCredentials') {
      this.VPasswordError.set(VError.message);
    } else if (VError.code === 'InvalidParameters') {
      this.VEmailError.set(FFieldError(VError, 'email'));
      this.VPasswordError.set(FFieldError(VError, 'password'));
      this.VFormError.set(VError.errors ? '' : VError.message);
    } else {
      this.VFormError.set(VError.message);
    }
  }
}
