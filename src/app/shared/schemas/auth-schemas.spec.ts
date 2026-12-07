import { VAccountLimits } from '../../core/schemas/common-schemas';
import { FValidateSchema } from '../../core/schemas/zod-validation';
import { TLoginField, TRegisterField, VLoginSchema, VRegisterSchema } from './auth-schemas';

describe('auth-schemas', () => {
  describe('VLoginSchema', () => {
    it('accepts valid credentials', () => {
      expect(
        FValidateSchema<TLoginField>(VLoginSchema, {
          email: ' maria@example.com ',
          password: 'secret',
        }),
      ).toEqual({});
    });

    it('rejects empty and malformed fields', () => {
      expect(FValidateSchema<TLoginField>(VLoginSchema, { email: '', password: '' })).toEqual({
        email: 'Enter your email.',
        password: 'Enter your password.',
      });
      expect(
        FValidateSchema<TLoginField>(VLoginSchema, {
          email: 'not-an-email',
          password: 'a'.repeat(VAccountLimits.PasswordMax + 1),
        }),
      ).toEqual({
        email: 'Enter a valid email.',
        password: `Use at most ${VAccountLimits.PasswordMax} characters.`,
      });
    });
  });

  describe('VRegisterSchema', () => {
    it('accepts a valid registration payload with matching passwords', () => {
      expect(
        FValidateSchema<TRegisterField>(VRegisterSchema, {
          name: 'Maria Silva',
          email: 'maria@example.com',
          password: 'strong-password',
          confirmPassword: 'strong-password',
        }),
      ).toEqual({});
    });

    it('validates limits and password confirmation mismatch', () => {
      expect(
        FValidateSchema<TRegisterField>(VRegisterSchema, {
          name: 'a'.repeat(VAccountLimits.NameMax + 1),
          email: 'a'.repeat(VAccountLimits.EmailMax) + '@x.io',
          password: 'short',
          confirmPassword: 'other',
        }),
      ).toEqual({
        name: `Use at most ${VAccountLimits.NameMax} characters.`,
        email: `Use at most ${VAccountLimits.EmailMax} characters.`,
        password: `Use at least ${VAccountLimits.PasswordMin} characters.`,
        confirmPassword: 'Passwords do not match.',
      });
    });

    it('asks to confirm the password when confirmPassword is empty', () => {
      expect(
        FValidateSchema<TRegisterField>(VRegisterSchema, {
          name: 'Maria',
          email: 'maria@example.com',
          password: 'strong-password',
          confirmPassword: '',
        }),
      ).toEqual({ confirmPassword: 'Confirm your password.' });
    });
  });
});
