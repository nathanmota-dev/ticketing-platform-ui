import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { CFormSkeleton } from '../../core/components/form-skeleton/form-skeleton';
import { CInput } from '../../core/components/input/input';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { VLoginPath } from '../../core/guards/auth-redirect';
import { IHasUnsavedChanges } from '../../core/guards/unsaved-changes-guard';
import { IAppError } from '../../core/interfaces/common/app-error';
import { TRole } from '../../core/interfaces/user/role';
import { IUser } from '../../core/interfaces/user/user';
import {
  FAddTouched,
  FClearFieldError,
  FVisibleFieldErrors,
} from '../../core/schemas/zod-validation';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CToastService } from '../../core/services/toast-service';
import { CUserFacade } from '../../core/services/user-facade';
import { CRolePicker } from '../../features/user-form/components/role-picker/role-picker';
import {
  FEmptyUserDraft,
  FRolesChanged,
  FToCreateRequest,
  FToUpdateRequest,
  FUserDraftFrom,
  FValidateUser,
  IUserDraft,
  TUserDraftField,
  TUserFormErrors,
  VUserLimits,
} from '../../features/user-form/models/user-draft';

const VUsersPath = '/admin/users';
const VApiFields: TUserDraftField[] = ['name', 'email', 'password', 'roles'];

/**
 * Creates a user with any roles (`/admin/users/new`) or edits one (`/admin/users/:id/edit`).
 * The API signs a user out when they are edited, so an admin editing their own account keeps their roles
 * and is sent to log in again after saving. Leaving with unsaved changes asks first.
 */
@Component({
  selector: 'app-user-form',
  imports: [CBackLink, CButton, CCard, CFormSkeleton, CInput, CRolePicker],
  templateUrl: './user-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeunload)': 'MWarnBeforeUnload($event)' },
})
export class CUserForm implements IHasUnsavedChanges {
  private readonly VUserFacade = inject(CUserFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VToast = inject(CToastService);
  private readonly VRouter = inject(Router);
  private readonly VDestroyRef = inject(DestroyRef);

  /** The list as the admin left it (search, page), or the plain list after a reload or a direct link. */
  protected readonly VUsersPath = FListUrl(
    this.VRouter.currentNavigation()?.extras.state?.['listUrl'] ?? history.state?.listUrl,
  );
  protected readonly VUsersLink = this.VRouter.parseUrl(this.VUsersPath);
  protected readonly VLimits = VUserLimits;
  protected readonly VUserId = inject(ActivatedRoute).snapshot.paramMap.get('id');

  protected readonly VDraft = signal<IUserDraft>(FEmptyUserDraft());
  private readonly VTouched = signal<ReadonlySet<TUserDraftField>>(new Set());
  private readonly VSubmitted = signal(false);
  private readonly VServerErrors = signal<TUserFormErrors>({});
  protected readonly VFormError = signal('');
  protected readonly VUser = signal<IUser | null>(null);
  protected readonly VLoading = signal(this.VUserId !== null);
  protected readonly VLoadError = signal('');
  protected readonly VSubmitting = signal(false);
  private readonly VInitialState = signal(JSON.stringify(this.VDraft()));
  private readonly VSaved = signal(false);

  private readonly VClientErrors = computed(() =>
    FValidateUser(this.VDraft(), this.VUserId ? 'edit' : 'create'),
  );
  protected readonly VErrors = computed(() =>
    FVisibleFieldErrors(
      this.VClientErrors(),
      this.VServerErrors(),
      this.VTouched(),
      this.VSubmitted(),
    ),
  );

  /** The admin is editing their own account. */
  protected readonly VIsSelf = computed(
    () => this.VUserId !== null && this.VUserId === this.VAuth.VCurrentUser()?.id,
  );
  protected readonly VTitle = computed(() => (this.VUserId ? 'Edit User' : 'New User'));

  constructor() {
    if (this.VUserId) {
      this.MLoad(this.VUserId);
    }
  }

  MSetField(VField: 'name' | 'email' | 'password', VValue: string): void {
    this.VDraft.update((VDraft) => ({ ...VDraft, [VField]: VValue }));
    this.VServerErrors.update((VErrors) => FClearFieldError(VErrors, VField));
    if (this.VFormError()) {
      this.VFormError.set('');
    }
  }

  MSetRoles(VRoles: TRole[]): void {
    this.VDraft.update((VDraft) => ({ ...VDraft, roles: VRoles }));
    this.VTouched.update((VTouched) => FAddTouched(VTouched, 'roles'));
    this.VServerErrors.update((VErrors) => FClearFieldError(VErrors, 'roles'));
    if (this.VFormError()) {
      this.VFormError.set('');
    }
  }

  MBlur(VField: TUserDraftField): void {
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
    const VUser = this.VUser();
    const VSave =
      this.VUserId && VUser
        ? this.VUserFacade.MUpdateWithRoles(
            this.VUserId,
            FToUpdateRequest(VDraft),
            !this.VIsSelf() && FRolesChanged(VUser.roles, VDraft.roles) ? VDraft.roles : null,
          )
        : this.VUserFacade.MCreate(FToCreateRequest(VDraft));

    this.VServerErrors.set({});
    this.VSubmitting.set(true);
    VSave.pipe(takeUntilDestroyed(this.VDestroyRef)).subscribe({
      next: () => {
        this.VSaved.set(true);
        if (this.VIsSelf()) {
          // The API ended every session of the edited user, this one included.
          this.VAuth.MClearSession();
          this.VToast.MInfo('Please log in again with your updated details.');
          void this.VRouter.navigateByUrl(VLoginPath);
        } else {
          void this.VRouter.navigateByUrl(this.VUsersPath);
        }
      },
      error: (VError: IAppError) => {
        this.VSubmitting.set(false);
        this.MShowError(VError);
      },
    });
  }

  MCancel(): void {
    void this.VRouter.navigateByUrl(this.VUsersPath);
  }

  MHasUnsavedChanges(): boolean {
    return !this.VSaved() && JSON.stringify(this.VDraft()) !== this.VInitialState();
  }

  MWarnBeforeUnload(VEvent: BeforeUnloadEvent): void {
    if (this.MHasUnsavedChanges()) {
      VEvent.preventDefault();
    }
  }

  private MLoad(VId: string): void {
    this.VUserFacade.MGet(VId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VUser) => {
          this.VUser.set(VUser);
          this.VDraft.set(FUserDraftFrom(VUser));
          this.VInitialState.set(JSON.stringify(this.VDraft()));
          this.VTouched.set(new Set());
          this.VSubmitted.set(false);
          this.VServerErrors.set({});
          this.VLoading.set(false);
        },
        error: (VError: IAppError) => {
          // A malformed id gets a 404 with no body, so the status says more than the generic message.
          this.VLoadError.set(VError.status === 404 ? VErrorMessages.UserNotFound : VError.message);
          this.VLoading.set(false);
        },
      });
  }

  private MShowError(VError: IAppError): void {
    if (VError.code === 'EmailAlreadyInUse') {
      this.VServerErrors.set({ email: VError.message });
      return;
    }
    if (VError.code !== 'InvalidParameters' || !VError.errors) {
      this.VFormError.set(VError.message);
      return;
    }
    const VErrors: TUserFormErrors = {};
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

/** The users list URL handed over by the list, only when it really is the users list. */
function FListUrl(VValue: unknown): string {
  return typeof VValue === 'string' && /^\/admin\/users(\?|$)/.test(VValue) ? VValue : VUsersPath;
}
