import { IUpdateProfileRequest } from '../../../core/interfaces/auth/update-profile-request';
import { IUser } from '../../../core/interfaces/user/user';
import { VAccountLimits } from '../../../core/schemas/common-schemas';
import { FValidateSchema, TFieldErrors } from '../../../core/schemas/zod-validation';
import { VProfileSchema } from '../schemas/profile-schema';

/** The logged-in user's profile as typed in the edit form of `/account`. */
export interface IProfileDraft {
  name: string;
  email: string;
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export type TProfileDraftField = keyof IProfileDraft;
export type TProfileFormErrors = TFieldErrors<TProfileDraftField>;

/** Limits of `UpdateProfileRequest` in the API. */
export const VProfileLimits = VAccountLimits;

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
  return FValidateSchema<TProfileDraftField>(VProfileSchema, VDraft);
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
