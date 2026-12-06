import { ICreateUserRequest } from '../../../core/interfaces/user/create-user-request';
import { TRole } from '../../../core/interfaces/user/role';
import { IUpdateUserRequest } from '../../../core/interfaces/user/update-user-request';
import { IUser } from '../../../core/interfaces/user/user';
import { VRoleDisplays } from '../../users/models/role-display';

/** `create` needs a password; `edit` keeps the current one when the field is left empty. */
export type TUserFormMode = 'create' | 'edit';

/** The user as typed in the form. */
export interface IUserDraft {
  name: string;
  email: string;
  password: string;
  roles: TRole[];
}

export type TUserDraftField = keyof IUserDraft;
export type TUserFormErrors = Partial<Record<TUserDraftField, string>>;

/** Limits of `CreateUserRequest` and `UpdateUserRequest` in the API. */
export const VUserLimits = {
  NameMax: 100,
  EmailMax: 254,
  PasswordMin: 8,
  PasswordMax: 72,
} as const;

const VEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FEmptyUserDraft(): IUserDraft {
  return { name: '', email: '', password: '', roles: ['customer'] };
}

export function FUserDraftFrom(VUser: IUser): IUserDraft {
  return { name: VUser.name, email: VUser.email, password: '', roles: FSortRoles(VUser.roles) };
}

/** One message per invalid field; an empty object means the draft can be sent. */
export function FValidateUser(VDraft: IUserDraft, VMode: TUserFormMode): TUserFormErrors {
  const VErrors: TUserFormErrors = {};
  const VName = VDraft.name.trim();
  const VEmail = VDraft.email.trim();

  if (!VName) {
    VErrors.name = 'Enter the name.';
  } else if (VName.length > VUserLimits.NameMax) {
    VErrors.name = `Use at most ${VUserLimits.NameMax} characters.`;
  }

  if (!VEmail) {
    VErrors.email = 'Enter the email.';
  } else if (VEmail.length > VUserLimits.EmailMax) {
    VErrors.email = `Use at most ${VUserLimits.EmailMax} characters.`;
  } else if (!VEmailPattern.test(VEmail)) {
    VErrors.email = 'Enter a valid email.';
  }

  if (!VDraft.password) {
    if (VMode === 'create') {
      VErrors.password = 'Enter a password.';
    }
  } else if (
    VDraft.password.length < VUserLimits.PasswordMin ||
    VDraft.password.length > VUserLimits.PasswordMax
  ) {
    VErrors.password = `Use ${VUserLimits.PasswordMin} to ${VUserLimits.PasswordMax} characters.`;
  }

  if (VDraft.roles.length === 0) {
    VErrors.roles = 'Choose at least one role.';
  }

  return VErrors;
}

export function FToCreateRequest(VDraft: IUserDraft): ICreateUserRequest {
  return {
    name: VDraft.name.trim(),
    email: VDraft.email.trim(),
    password: VDraft.password,
    roles: FSortRoles(VDraft.roles),
  };
}

/** An empty password is left out, so the API keeps the current one. */
export function FToUpdateRequest(VDraft: IUserDraft): IUpdateUserRequest {
  return {
    name: VDraft.name.trim(),
    email: VDraft.email.trim(),
    ...(VDraft.password ? { password: VDraft.password } : {}),
  };
}

/** True when the two lists hold different roles, whatever their order. */
export function FRolesChanged(VBefore: readonly TRole[], VAfter: readonly TRole[]): boolean {
  return VBefore.length !== VAfter.length || VBefore.some((VRole) => !VAfter.includes(VRole));
}

/** The roles in the order of `VRoleDisplays`, without repeats. */
export function FSortRoles(VRoles: readonly TRole[]): TRole[] {
  return VRoleDisplays.map((VDisplay) => VDisplay.role).filter((VRole) => VRoles.includes(VRole));
}
