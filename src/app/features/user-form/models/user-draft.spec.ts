import { IUser } from '../../../core/interfaces/user/user';
import {
  FEmptyUserDraft,
  FRolesChanged,
  FToCreateRequest,
  FToUpdateRequest,
  FUserDraftFrom,
  FValidateUser,
  IUserDraft,
} from './user-draft';

const VValid: IUserDraft = {
  name: ' Maria Silva ',
  email: ' maria@example.com ',
  password: 's3nha-forte',
  roles: ['customer', 'admin'],
};

describe('user draft', () => {
  it('starts a new user as a customer', () => {
    expect(FEmptyUserDraft()).toEqual({ name: '', email: '', password: '', roles: ['customer'] });
  });

  it('fills the form from a user, without a password', () => {
    const VUser: IUser = {
      id: 'u1',
      name: 'Maria',
      email: 'maria@example.com',
      roles: ['customer', 'admin'],
      createdAt: '',
      updatedAt: '',
    };
    expect(FUserDraftFrom(VUser)).toEqual({
      name: 'Maria',
      email: 'maria@example.com',
      password: '',
      roles: ['admin', 'customer'],
    });
  });

  it('accepts a valid draft', () => {
    expect(FValidateUser(VValid, 'create')).toEqual({});
  });

  it('asks for every required field on create', () => {
    expect(FValidateUser({ name: ' ', email: '', password: '', roles: [] }, 'create')).toEqual({
      name: 'Enter the name.',
      email: 'Enter the email.',
      password: 'Enter a password.',
      roles: 'Choose at least one role.',
    });
  });

  it('keeps the current password on edit when the field is empty', () => {
    expect(FValidateUser({ ...VValid, password: '' }, 'edit')).toEqual({});
  });

  it.each([
    [{ email: 'maria@' }, { email: 'Enter a valid email.' }],
    [{ name: 'a'.repeat(101) }, { name: 'Use at most 100 characters.' }],
    [{ email: 'a'.repeat(250) + '@x.io' }, { email: 'Use at most 254 characters.' }],
    [{ password: '1234567' }, { password: 'Use 8 to 72 characters.' }],
    [{ password: 'a'.repeat(73) }, { password: 'Use 8 to 72 characters.' }],
  ])('rejects %j', (VChange, VErrors) => {
    expect(FValidateUser({ ...VValid, ...VChange }, 'edit')).toEqual(VErrors);
  });

  it('builds the create request with trimmed fields and ordered roles', () => {
    expect(FToCreateRequest(VValid)).toEqual({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 's3nha-forte',
      roles: ['admin', 'customer'],
    });
  });

  it('leaves an empty password out of the update request', () => {
    expect(FToUpdateRequest({ ...VValid, password: '' })).toEqual({
      name: 'Maria Silva',
      email: 'maria@example.com',
    });
    expect(FToUpdateRequest(VValid).password).toBe('s3nha-forte');
  });

  it('tells whether the roles changed, whatever their order', () => {
    expect(FRolesChanged(['admin', 'customer'], ['customer', 'admin'])).toBe(false);
    expect(FRolesChanged(['admin'], ['admin', 'customer'])).toBe(true);
    expect(FRolesChanged(['admin'], ['organizer'])).toBe(true);
  });
});
