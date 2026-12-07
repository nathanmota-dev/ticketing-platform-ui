import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
import {
  FAddTouched,
  FClearFieldError,
  FValidateSchema,
  FVisibleFieldErrors,
  TFieldErrors,
} from '../../../core/schemas/zod-validation';
import { CAuthFacade } from '../../../core/services/auth-facade';
import { TLoginField, VLoginSchema } from '../../schemas/auth-schemas';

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
  private readonly VTouched = signal<ReadonlySet<TLoginField>>(new Set());
  private readonly VSubmitted = signal(false);
  private readonly VServerErrors = signal<TFieldErrors<TLoginField>>({});
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);

  private readonly VClientErrors = computed(() =>
    FValidateSchema<TLoginField>(VLoginSchema, {
      email: this.VEmail(),
      password: this.VPassword(),
    }),
  );
  protected readonly VErrors = computed(() =>
    FVisibleFieldErrors(
      this.VClientErrors(),
      this.VServerErrors(),
      this.VTouched(),
      this.VSubmitted(),
    ),
  );

  MSetField(VField: TLoginField, VValue: string): void {
    if (VField === 'email') {
      this.VEmail.set(VValue);
    } else {
      this.VPassword.set(VValue);
    }
    this.VServerErrors.update((VErrors) => FClearFieldError(VErrors, VField));
    if (this.VFormError()) {
      this.VFormError.set('');
    }
  }

  MBlur(VField: TLoginField): void {
    this.VTouched.update((VTouched) => FAddTouched(VTouched, VField));
  }

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting()) {
      return;
    }

    this.VSubmitted.set(true);
    this.VFormError.set('');
    if (Object.keys(this.VClientErrors()).length > 0) {
      return;
    }

    this.VServerErrors.set({});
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

  private MShowError(VError: IAppError): void {
    if (VError.code === 'InvalidCredentials') {
      this.VServerErrors.set({ password: VError.message });
    } else if (VError.code === 'InvalidParameters') {
      const VServer: TFieldErrors<TLoginField> = {};
      const VEmailError = FFieldError(VError, 'email');
      const VPasswordError = FFieldError(VError, 'password');
      if (VEmailError) VServer.email = VEmailError;
      if (VPasswordError) VServer.password = VPasswordError;
      this.VServerErrors.set(VServer);
      this.VFormError.set(VError.errors ? '' : VError.message);
    } else {
      this.VFormError.set(VError.message);
    }
  }
}
