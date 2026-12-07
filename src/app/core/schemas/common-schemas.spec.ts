import {
  FEmailSchema,
  FPasswordSchema,
  FTrimmedRequiredSchema,
  VAccountLimits,
  VNewsletterSchema,
  VUploadFileSchema,
} from './common-schemas';
import { FValidateSchema } from './zod-validation';

describe('common-schemas', () => {
  it('validates trimmed required strings with max length', () => {
    const VSchema = FTrimmedRequiredSchema('Required.', 5, 'Max 5.');
    expect(VSchema.safeParse('  ok  ').success).toBe(true);
    expect(VSchema.safeParse('   ').error?.issues[0].message).toBe('Required.');
    expect(VSchema.safeParse('123456').error?.issues[0].message).toBe('Max 5.');
  });

  it('validates email format and max length', () => {
    const VSchema = FEmailSchema('Enter email.');
    expect(VSchema.safeParse(' user@example.com ').success).toBe(true);
    expect(VSchema.safeParse('   ').error?.issues[0].message).toBe('Enter email.');
    expect(VSchema.safeParse('bad@').error?.issues[0].message).toBe('Enter a valid email.');
    expect(
      VSchema.safeParse('a'.repeat(VAccountLimits.EmailMax) + '@x.io').error?.issues[0].message,
    ).toBe(`Use at most ${VAccountLimits.EmailMax} characters.`);
  });

  it('validates passwords within min and max bounds', () => {
    const VSchema = FPasswordSchema();
    expect(VSchema.safeParse('12345678').success).toBe(true);
    expect(VSchema.safeParse('1234567').error?.issues[0].message).toBe('Use 8 to 72 characters.');
    expect(VSchema.safeParse('a'.repeat(73)).error?.issues[0].message).toBe(
      'Use 8 to 72 characters.',
    );
  });

  it('validates newsletter email', () => {
    expect(FValidateSchema(VNewsletterSchema, { email: 'fan@example.com' })).toEqual({});
    expect(FValidateSchema(VNewsletterSchema, { email: 'invalid' })).toEqual({
      email: 'Enter a valid email.',
    });
  });

  it('validates upload files by content type and size', () => {
    expect(VUploadFileSchema.safeParse({ type: 'image/png', size: 1024 }).success).toBe(true);
    expect(VUploadFileSchema.safeParse({ type: 'image/gif', size: 1024 }).error?.issues[0].message).toBe(
      'The file must be a JPEG, PNG or WebP image.',
    );
    expect(VUploadFileSchema.safeParse({ type: 'image/jpeg', size: 0 }).error?.issues[0].message).toBe(
      'The file must have between 1 byte and 10 MB.',
    );
  });
});
