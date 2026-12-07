import * as z from 'zod/mini';
import {
  FEmailSchema,
  FTrimmedRequiredSchema,
  VAccountLimits,
} from '../../../core/schemas/common-schemas';
import { TUserFormMode } from '../models/user-draft';

export function FCreateUserSchema(VMode: TUserFormMode) {
  return z
    .object({
      name: FTrimmedRequiredSchema('Enter the name.', VAccountLimits.NameMax),
      email: FEmailSchema('Enter the email.'),
      password: z.string(),
      roles: z.array(z.string()).check(z.minLength(1, 'Choose at least one role.')),
    })
    .check(
      z.superRefine((VDraft, VCtx) => {
        if (!VDraft.password) {
          if (VMode === 'create') {
            VCtx.addIssue({
              code: 'custom',
              path: ['password'],
              message: 'Enter a password.',
            });
          }
          return;
        }

        if (
          VDraft.password.length < VAccountLimits.PasswordMin ||
          VDraft.password.length > VAccountLimits.PasswordMax
        ) {
          VCtx.addIssue({
            code: 'custom',
            path: ['password'],
            message: `Use ${VAccountLimits.PasswordMin} to ${VAccountLimits.PasswordMax} characters.`,
          });
        }
      }),
    );
}
