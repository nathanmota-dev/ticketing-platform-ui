import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { CInput } from '../../core/components/input/input';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { FLandingPathFor, FSafeReturnUrl } from '../../core/guards/auth-redirect';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CAuthFacade } from '../../core/services/auth-facade';

const VEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-login',
  imports: [CButton, CInput, RouterLink],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CLogin {
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);
  private readonly VRoute = inject(ActivatedRoute);

  protected readonly VEmail = signal('');
  protected readonly VPassword = signal('');
  protected readonly VEmailError = signal('');
  protected readonly VPasswordError = signal('');
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);
  protected readonly VReturnUrl = this.VRoute.snapshot.queryParamMap.get('returnUrl');

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting() || !this.MValidate()) {
      return;
    }

    this.VSubmitting.set(true);
    this.VAuth.MLogin({ email: this.VEmail().trim(), password: this.VPassword() }).subscribe({
      next: (VUser) =>
        void this.VRouter.navigateByUrl(
          FSafeReturnUrl(this.VReturnUrl, FLandingPathFor(VUser.roles)),
        ),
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
