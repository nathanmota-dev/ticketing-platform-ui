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
import { switchMap } from 'rxjs';
import { CButton } from '../../../core/components/button/button';
import { CInput } from '../../../core/components/input/input';
import { FFieldError } from '../../../core/erros/error-message-resolver';
import { TSignUpRole } from '../../../core/interfaces/auth/register-request';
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
import { TRegisterField, VRegisterSchema } from '../../schemas/auth-schemas';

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
  protected readonly VConfirmPassword = signal('');
  private readonly VTouched = signal<ReadonlySet<TRegisterField>>(new Set());
  private readonly VSubmitted = signal(false);
  private readonly VServerErrors = signal<TFieldErrors<TRegisterField>>({});
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);

  private readonly VClientErrors = computed(() =>
    FValidateSchema<TRegisterField>(VRegisterSchema, {
      name: this.VName(),
      email: this.VEmail(),
      password: this.VPassword(),
      confirmPassword: this.VConfirmPassword(),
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

  MSetField(VField: TRegisterField, VValue: string): void {
    if (VField === 'name') {
      this.VName.set(VValue);
    } else if (VField === 'email') {
      this.VEmail.set(VValue);
    } else if (VField === 'password') {
      this.VPassword.set(VValue);
      if (this.VConfirmPassword()) {
        this.VTouched.update((VTouched) => FAddTouched(VTouched, 'confirmPassword'));
      }
    } else {
      this.VConfirmPassword.set(VValue);
      if (VValue) {
        this.VTouched.update((VTouched) => FAddTouched(VTouched, 'confirmPassword'));
      }
    }

    this.VServerErrors.update((VErrors) =>
      VField === 'password'
        ? FClearFieldError(VErrors, 'password', 'confirmPassword')
        : FClearFieldError(VErrors, VField),
    );
    if (this.VFormError()) {
      this.VFormError.set('');
    }
  }

  MBlur(VField: TRegisterField): void {
    this.VTouched.update((VTouched) => FAddTouched(VTouched, VField));
  }

  /** The API creates the account without logging in, so the form logs in right after. */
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

  private MShowError(VError: IAppError): void {
    if (VError.code === 'EmailAlreadyInUse') {
      this.VServerErrors.set({ email: VError.message });
    } else if (VError.code === 'InvalidParameters' && VError.errors) {
      const VServer: TFieldErrors<TRegisterField> = {};
      for (const VField of ['name', 'email', 'password'] as const) {
        const VMessage = FFieldError(VError, VField);
        if (VMessage) {
          VServer[VField] = VMessage;
        }
      }
      this.VServerErrors.set(VServer);
    } else {
      this.VFormError.set(VError.message);
    }
  }
}
