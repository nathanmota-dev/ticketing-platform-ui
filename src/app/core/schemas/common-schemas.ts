import * as z from 'zod/mini';
import { VUploadPolicy } from '../interfaces/upload/upload-policy';

/** Shared field limits across account, registration, and admin user forms (mirroring the API). */
export const VAccountLimits = {
  NameMax: 100,
  EmailMax: 254,
  PasswordMin: 8,
  PasswordMax: 72,
} as const;

export function FTrimmedRequiredSchema(
  VRequiredMessage: string,
  VMax?: number,
  VMaxMessage?: string,
) {
  if (VMax === undefined) {
    return z.string().check(z.trim(), z.minLength(1, VRequiredMessage));
  }
  return z.string().check(
    z.trim(),
    z.minLength(1, VRequiredMessage),
    z.maxLength(VMax, VMaxMessage ?? `Use at most ${VMax} characters.`),
  );
}

export function FEmailSchema(VRequiredMessage = 'Enter your email.') {
  return z.string().check(
    z.trim(),
    z.minLength(1, VRequiredMessage),
    z.maxLength(VAccountLimits.EmailMax, `Use at most ${VAccountLimits.EmailMax} characters.`),
    z.email('Enter a valid email.'),
  );
}

export function FPasswordSchema(
  VOptions: {
    requiredMessage?: string;
    minMessage?: string;
    maxMessage?: string;
  } = {},
) {
  const VRangeMessage = `Use ${VAccountLimits.PasswordMin} to ${VAccountLimits.PasswordMax} characters.`;
  const VChecks = [
    ...(VOptions.requiredMessage ? [z.minLength(1, VOptions.requiredMessage)] : []),
    z.minLength(VAccountLimits.PasswordMin, VOptions.minMessage ?? VRangeMessage),
    z.maxLength(VAccountLimits.PasswordMax, VOptions.maxMessage ?? VRangeMessage),
  ];
  return z.string().check(...VChecks);
}

/** Newsletter subscription field in the app footer. */
export const VNewsletterSchema = z.object({
  email: FEmailSchema('Enter your email.'),
});

/** Validates an image file before requesting a presigned upload URL. */
export const VUploadFileSchema = z
  .object({
    type: z.string(),
    size: z.number(),
  })
  .check(
    z.superRefine((VFile, VCtx) => {
      if (!(VUploadPolicy.AcceptedTypes as readonly string[]).includes(VFile.type)) {
        VCtx.addIssue({
          code: 'custom',
          message: 'The file must be a JPEG, PNG or WebP image.',
        });
        return;
      }
      if (VFile.size < 1 || VFile.size > VUploadPolicy.MaxBytes) {
        VCtx.addIssue({
          code: 'custom',
          message: 'The file must have between 1 byte and 10 MB.',
        });
      }
    }),
  );
