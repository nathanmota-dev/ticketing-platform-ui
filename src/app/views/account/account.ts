import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CBadge } from '../../core/components/badge/badge';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { CInput } from '../../core/components/input/input';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { FLogoutPathFor } from '../../core/guards/auth-redirect';
import { IHasUnsavedChanges } from '../../core/guards/unsaved-changes-guard';
import { IAppError } from '../../core/interfaces/common/app-error';
import {
  FAddTouched,
  FClearFieldError,
  FVisibleFieldErrors,
} from '../../core/schemas/zod-validation';
import { CAuthFacade } from '../../core/services/auth-facade';
import {
  FEmptyProfileDraft,
  FProfileDraftFrom,
  FToUpdateProfileRequest,
  FValidateProfile,
  IProfileDraft,
  TProfileDraftField,
  TProfileFormErrors,
  VProfileLimits,
} from '../../features/account/models/profile-draft';
import { FRoleDisplaysOf } from '../../features/users/models/role-display';

const VApiFields: TProfileDraftField[] = ['name', 'email', 'password', 'currentPassword'];
const VPasswordFields: TProfileDraftField[] = ['currentPassword', 'password', 'confirmPassword'];

/**
 * The account of the logged-in user, whatever their role, with inline profile editing (`PUT /api/auth/me`)
 * and logout on the same `/account` route.
 */
@Component({
  selector: 'app-account',
  imports: [CBadge, CButton, CCard, CInput, DatePipe],
  templateUrl: './account.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeunload)': 'MWarnBeforeUnload($event)' },
})
export class CAccount implements IHasUnsavedChanges {
  private readonly VAuth = inject(CAuthFacade);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VLimits = VProfileLimits;
  protected readonly VUser = this.VAuth.VCurrentUser;
  protected readonly VInitial = computed(
    () => this.VUser()?.name.trim().charAt(0).toUpperCase() || '?',
  );
  protected readonly VRoles = computed(() => FRoleDisplaysOf(this.VUser()?.roles ?? []));
  protected readonly VLoggingOut = signal(false);

  protected readonly VEditing = signal(false);
  protected readonly VDraft = signal<IProfileDraft>(FEmptyProfileDraft());
  private readonly VTouched = signal<ReadonlySet<TProfileDraftField>>(new Set());
  private readonly VSubmitted = signal(false);
  private readonly VServerErrors = signal<TProfileFormErrors>({});
  protected readonly VFormError = signal('');
  protected readonly VSubmitting = signal(false);
  private readonly VInitialState = signal(JSON.stringify(FEmptyProfileDraft()));

  private readonly VClientErrors = computed(() => FValidateProfile(this.VDraft()));
  protected readonly VChangingPassword = computed(() => {
    const VDraft = this.VDraft();
    return Boolean(VDraft.currentPassword || VDraft.password || VDraft.confirmPassword);
  });
  protected readonly VErrors = computed(() =>
    FVisibleFieldErrors(
      this.VClientErrors(),
      this.VServerErrors(),
      this.VTouched(),
      this.VSubmitted(),
    ),
  );

  MStartEdit(): void {
    const VAccount = this.VUser();
    if (!VAccount || this.VLoggingOut()) {
      return;
    }
    const VDraft = FProfileDraftFrom(VAccount);
    this.VDraft.set(VDraft);
    this.VInitialState.set(JSON.stringify(VDraft));
    this.MResetValidation();
    this.VEditing.set(true);
  }

  MCancelEdit(): void {
    if (this.VSubmitting()) {
      return;
    }
    this.VEditing.set(false);
    this.MResetValidation();
  }

  MSetField(VField: TProfileDraftField, VValue: string): void {
    const VNextDraft = { ...this.VDraft(), [VField]: VValue };
    this.VDraft.set(VNextDraft);

    this.VServerErrors.update((VErrors) =>
      VField === 'password'
        ? FClearFieldError(VErrors, 'password', 'confirmPassword')
        : FClearFieldError(VErrors, VField),
    );
    if (this.VFormError()) {
      this.VFormError.set('');
    }

    if (
      (VField === 'confirmPassword' && VValue.length > 0) ||
      (VField === 'password' && VNextDraft.confirmPassword.length > 0)
    ) {
      this.VTouched.update((VTouched) => FAddTouched(VTouched, 'confirmPassword'));
    } else if (
      VPasswordFields.includes(VField) &&
      !VNextDraft.currentPassword &&
      !VNextDraft.password &&
      !VNextDraft.confirmPassword
    ) {
      this.VTouched.update((VTouched) => {
        if (VPasswordFields.every((VKey) => !VTouched.has(VKey))) {
          return VTouched;
        }
        const VNext = new Set(VTouched);
        for (const VKey of VPasswordFields) {
          VNext.delete(VKey);
        }
        return VNext;
      });
    }
  }

  MBlur(VField: TProfileDraftField): void {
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

    const VDraft = this.VDraft();
    this.VServerErrors.set({});
    this.VSubmitting.set(true);
    this.VAuth.MUpdateProfile(FToUpdateProfileRequest(VDraft))
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: () => {
          this.VSubmitting.set(false);
          this.VEditing.set(false);
          this.MResetValidation();
        },
        error: (VError: IAppError) => {
          this.VSubmitting.set(false);
          this.MShowError(VError);
        },
      });
  }

  MLogout(): void {
    if (this.VLoggingOut()) {
      return;
    }
    this.VLoggingOut.set(true);
    this.VAuth.MLogout(FLogoutPathFor(this.VAuth.VRoles())).subscribe({
      error: () => this.VLoggingOut.set(false),
    });
  }

  MHasUnsavedChanges(): boolean {
    return this.VEditing() && JSON.stringify(this.VDraft()) !== this.VInitialState();
  }

  MWarnBeforeUnload(VEvent: BeforeUnloadEvent): void {
    if (this.MHasUnsavedChanges()) {
      VEvent.preventDefault();
    }
  }

  private MResetValidation(): void {
    this.VTouched.set(new Set());
    this.VSubmitted.set(false);
    this.VServerErrors.set({});
    this.VFormError.set('');
  }

  private MShowError(VError: IAppError): void {
    if (VError.code === 'EmailAlreadyInUse') {
      this.VServerErrors.set({ email: VError.message });
      return;
    }
    if (VError.code === 'InvalidCurrentPassword') {
      this.VServerErrors.set({ currentPassword: VError.message });
      return;
    }
    if (VError.code !== 'InvalidParameters' || !VError.errors) {
      this.VFormError.set(VError.message);
      return;
    }
    const VErrors: TProfileFormErrors = {};
    for (const VField of VApiFields) {
      const VMessage = FFieldError(VError, VField);
      if (VMessage) {
        VErrors[VField] = VMessage;
      }
    }
    this.VServerErrors.set(VErrors);
    if (Object.keys(VErrors).length === 0) {
      this.VFormError.set(Object.values(VError.errors)[0]?.[0] ?? VError.message);
    }
  }
}
