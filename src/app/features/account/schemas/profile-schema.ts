import * as z from 'zod/mini';
import {
  FEmailSchema,
  FTrimmedRequiredSchema,
  VAccountLimits,
} from '../../../core/schemas/common-schemas';

export const VProfileSchema = z
  .object({
    name: FTrimmedRequiredSchema('Enter your name.', VAccountLimits.NameMax),
    email: FEmailSchema('Enter your email.'),
    currentPassword: z.string(),
    password: z.string(),
    confirmPassword: z.string(),
  })
  .check(
    z.superRefine((VDraft, VCtx) => {
      const VWantsPasswordChange = Boolean(
        VDraft.password || VDraft.currentPassword || VDraft.confirmPassword,
      );
      if (!VWantsPasswordChange) {
        return;
      }

      if (!VDraft.currentPassword) {
        VCtx.addIssue({
          code: 'custom',
          path: ['currentPassword'],
          message: 'Enter your current password to set a new one.',
        });
      } else if (VDraft.currentPassword.length > VAccountLimits.PasswordMax) {
        VCtx.addIssue({
          code: 'custom',
          path: ['currentPassword'],
          message: `Use at most ${VAccountLimits.PasswordMax} characters.`,
        });
      }

      if (!VDraft.password) {
        VCtx.addIssue({
          code: 'custom',
          path: ['password'],
          message: 'Enter a new password.',
        });
      } else if (
        VDraft.password.length < VAccountLimits.PasswordMin ||
        VDraft.password.length > VAccountLimits.PasswordMax
      ) {
        VCtx.addIssue({
          code: 'custom',
          path: ['password'],
          message: `Use ${VAccountLimits.PasswordMin} to ${VAccountLimits.PasswordMax} characters.`,
        });
      }

      if (!VDraft.confirmPassword) {
        VCtx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Confirm your new password.',
        });
      } else if (VDraft.password && VDraft.confirmPassword !== VDraft.password) {
        VCtx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Passwords do not match.',
        });
      }
    }),
  );
