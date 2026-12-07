import { IUpdateProfileRequest } from '../../../core/interfaces/auth/update-profile-request';
import { IUser } from '../../../core/interfaces/user/user';

/** The logged-in user's profile as typed in the edit form of `/account`. */
export interface IProfileDraft {
  name: string;
  email: string;
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export type TProfileDraftField = keyof IProfileDraft;
export type TProfileFormErrors = Partial<Record<TProfileDraftField, string>>;

/** Limits of `UpdateProfileRequest` in the API. */
export const VProfileLimits = {
  NameMax: 100,
  EmailMax: 254,
  PasswordMin: 8,
  PasswordMax: 72,
} as const;

const VEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FEmptyProfileDraft(): IProfileDraft {
  return { name: '', email: '', currentPassword: '', password: '', confirmPassword: '' };
}

export function FProfileDraftFrom(VUser: IUser): IProfileDraft {
  return {
    name: VUser.name,
    email: VUser.email,
    currentPassword: '',
    password: '',
    confirmPassword: '',
  };
}

/** One message per invalid field; an empty object means the draft can be sent to `PUT /api/auth/me`. */
export function FValidateProfile(VDraft: IProfileDraft): TProfileFormErrors {
  const VErrors: TProfileFormErrors = {};
  const VName = VDraft.name.trim();
  const VEmail = VDraft.email.trim();

  if (!VName) {
    VErrors.name = 'Enter your name.';
  } else if (VName.length > VProfileLimits.NameMax) {
    VErrors.name = `Use at most ${VProfileLimits.NameMax} characters.`;
  }

  if (!VEmail) {
    VErrors.email = 'Enter your email.';
  } else if (VEmail.length > VProfileLimits.EmailMax) {
    VErrors.email = `Use at most ${VProfileLimits.EmailMax} characters.`;
  } else if (!VEmailPattern.test(VEmail)) {
    VErrors.email = 'Enter a valid email.';
  }

  const VWantsPasswordChange = Boolean(
    VDraft.password || VDraft.currentPassword || VDraft.confirmPassword,
  );

  if (VWantsPasswordChange) {
    if (!VDraft.currentPassword) {
      VErrors.currentPassword = 'Enter your current password to set a new one.';
    } else if (VDraft.currentPassword.length > VProfileLimits.PasswordMax) {
      VErrors.currentPassword = `Use at most ${VProfileLimits.PasswordMax} characters.`;
    }

    if (!VDraft.password) {
      VErrors.password = 'Enter a new password.';
    } else if (
      VDraft.password.length < VProfileLimits.PasswordMin ||
      VDraft.password.length > VProfileLimits.PasswordMax
    ) {
      VErrors.password = `Use ${VProfileLimits.PasswordMin} to ${VProfileLimits.PasswordMax} characters.`;
    }

    if (!VDraft.confirmPassword) {
      VErrors.confirmPassword = 'Confirm your new password.';
    } else if (VDraft.password && VDraft.confirmPassword !== VDraft.password) {
      VErrors.confirmPassword = 'Passwords do not match.';
    }
  }

  return VErrors;
}

/** Leaves `password` and `currentPassword` out when no new password is set, so the API keeps the current one. */
export function FToUpdateProfileRequest(VDraft: IProfileDraft): IUpdateProfileRequest {
  return {
    name: VDraft.name.trim(),
    email: VDraft.email.trim(),
    ...(VDraft.password
      ? { password: VDraft.password, currentPassword: VDraft.currentPassword }
      : {}),
  };
}
