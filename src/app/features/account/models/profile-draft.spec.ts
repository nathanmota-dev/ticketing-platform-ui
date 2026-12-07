import { IUser } from '../../../core/interfaces/user/user';
import {
  FEmptyProfileDraft,
  FProfileDraftFrom,
  FToUpdateProfileRequest,
  FValidateProfile,
  VProfileLimits,
} from './profile-draft';

const VSampleUser: IUser = {
  id: '1',
  name: 'Maria Silva',
  email: 'maria@example.com',
  roles: ['customer'],
  createdAt: '2026-12-01T12:00:00Z',
  updatedAt: '2026-12-01T12:00:00Z',
};

describe('profile-draft', () => {
  it('builds a draft from the current user with empty password fields', () => {
    expect(FProfileDraftFrom(VSampleUser)).toEqual({
      name: 'Maria Silva',
      email: 'maria@example.com',
      currentPassword: '',
      password: '',
      confirmPassword: '',
    });
  });

  it('accepts name and email updates without password fields', () => {
    const VDraft = {
      ...FProfileDraftFrom(VSampleUser),
      name: '  Maria Souza  ',
      email: '  maria.souza@example.com  ',
    };
    expect(FValidateProfile(VDraft)).toEqual({});
    expect(FToUpdateProfileRequest(VDraft)).toEqual({
      name: 'Maria Souza',
      email: 'maria.souza@example.com',
    });
  });

  it('validates required name, email and field limits', () => {
    const VEmptyErrors = FValidateProfile(FEmptyProfileDraft());
    expect(VEmptyErrors.name).toBeTruthy();
    expect(VEmptyErrors.email).toBeTruthy();

    const VInvalid = FValidateProfile({
      name: 'a'.repeat(VProfileLimits.NameMax + 1),
      email: 'not-an-email',
      currentPassword: '',
      password: '',
      confirmPassword: '',
    });
    expect(VInvalid.name).toContain(`${VProfileLimits.NameMax}`);
    expect(VInvalid.email).toBe('Enter a valid email.');
  });

  it('requires current password, valid new password and matching confirmation when changing password', () => {
    const VMissing = FValidateProfile({
      ...FProfileDraftFrom(VSampleUser),
      password: 'short',
    });
    expect(VMissing.currentPassword).toBeTruthy();
    expect(VMissing.password).toContain(`${VProfileLimits.PasswordMin}`);
    expect(VMissing.confirmPassword).toBeTruthy();

    const VMismatch = FValidateProfile({
      ...FProfileDraftFrom(VSampleUser),
      currentPassword: 'old-password',
      password: 'new-password-123',
      confirmPassword: 'different-password',
    });
    expect(VMismatch.currentPassword).toBeUndefined();
    expect(VMismatch.password).toBeUndefined();
    expect(VMismatch.confirmPassword).toBe('Passwords do not match.');
  });

  it('requires new password when only current password is typed', () => {
    const VErrors = FValidateProfile({
      ...FProfileDraftFrom(VSampleUser),
      currentPassword: 'old-password',
    });
    expect(VErrors.password).toBeTruthy();
    expect(VErrors.confirmPassword).toBeTruthy();
  });

  it('includes password and currentPassword in the request when changing password', () => {
    const VDraft = {
      ...FProfileDraftFrom(VSampleUser),
      currentPassword: 'old-password',
      password: 'new-password-123',
      confirmPassword: 'new-password-123',
    };
    expect(FValidateProfile(VDraft)).toEqual({});
    expect(FToUpdateProfileRequest(VDraft)).toEqual({
      name: 'Maria Silva',
      email: 'maria@example.com',
      currentPassword: 'old-password',
      password: 'new-password-123',
    });
  });
});
