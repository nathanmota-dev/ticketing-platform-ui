import * as z from 'zod/mini';
import {
  FEmailSchema,
  FPasswordSchema,
  FTrimmedRequiredSchema,
  VAccountLimits,
} from '../../core/schemas/common-schemas';

export const VLoginSchema = z.object({
  email: FEmailSchema('Enter your email.'),
  password: z.string().check(
    z.minLength(1, 'Enter your password.'),
    z.maxLength(
      VAccountLimits.PasswordMax,
      `Use at most ${VAccountLimits.PasswordMax} characters.`,
    ),
  ),
});

export type TLoginField = keyof z.infer<typeof VLoginSchema>;

export const VRegisterSchema = z
  .object({
    name: FTrimmedRequiredSchema('Enter your name.', VAccountLimits.NameMax),
    email: FEmailSchema('Enter your email.'),
    password: FPasswordSchema({
      minMessage: `Use at least ${VAccountLimits.PasswordMin} characters.`,
      maxMessage: `Use at most ${VAccountLimits.PasswordMax} characters.`,
    }),
    confirmPassword: z.string(),
  })
  .check(
    z.superRefine((VData, VCtx) => {
      if (!VData.confirmPassword) {
        VCtx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Confirm your password.',
        });
      } else if (VData.confirmPassword !== VData.password) {
        VCtx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Passwords do not match.',
        });
      }
    }),
  );

export type TRegisterField = keyof z.infer<typeof VRegisterSchema>;
