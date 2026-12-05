import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CButton } from '../../core/components/button/button';
import { CInput } from '../../core/components/input/input';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { FSafeReturnUrl } from '../../core/guards/auth-redirect';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CAuthFacade } from '../../core/services/auth-facade';

const VEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VPasswordMinLength = 8;
const VPasswordMaxLength = 72;

@Component({
  selector: 'app-register',
  imports: [CButton, CInput, RouterLink],
  templateUrl: './register.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CRegister {
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);
  private readonly VRoute = inject(ActivatedRoute);

  protected readonly VName = signal('');
  protected readonly VEmail = signal('');
  protected readonly VPassword = signal('');
  protected readonly VNameError = signal('');
  protected readonly VEmailError = signal('');
  protected readonly VPasswordError = signal('');
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);
  protected readonly VReturnUrl = this.VRoute.snapshot.queryParamMap.get('returnUrl');

  /** The API creates the account without logging in, so the page logs in right after. */
  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting() || !this.MValidate()) {
      return;
    }

    const VCredentials = { email: this.VEmail().trim(), password: this.VPassword() };
    this.VSubmitting.set(true);
    this.VAuth.MRegister({ name: this.VName().trim(), ...VCredentials })
      .pipe(switchMap(() => this.VAuth.MLogin(VCredentials)))
      .subscribe({
        next: () => void this.VRouter.navigateByUrl(FSafeReturnUrl(this.VReturnUrl)),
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
