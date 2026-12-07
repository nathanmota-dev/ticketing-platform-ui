import * as z from 'zod/mini';
import { FTrimmedRequiredSchema } from '../../../core/schemas/common-schemas';

export const VEventLimits = {
  NameMax: 200,
  DescriptionMax: 5000,
} as const;

export function FCreateEventSchema(VNow = new Date()) {
  return z
    .object({
      name: FTrimmedRequiredSchema(
        'Enter the event name.',
        VEventLimits.NameMax,
        `Use up to ${VEventLimits.NameMax} characters.`,
      ),
      category: z.string().check(z.minLength(1, 'Choose a category.')),
      venueId: z.string().check(z.minLength(1, 'Choose a venue.')),
      startsAt: z.string(),
      endsAt: z.string(),
      description: z.string().check(
        z.trim(),
        z.maxLength(VEventLimits.DescriptionMax, `Use up to ${VEventLimits.DescriptionMax} characters.`),
      ),
    })
    .check(
      z.superRefine((VDraft, VCtx) => {
        const VStartsAt = FParseLocalInput(VDraft.startsAt);
        const VEndsAt = FParseLocalInput(VDraft.endsAt);

        if (!VStartsAt) {
          VCtx.addIssue({
            code: 'custom',
            path: ['startsAt'],
            message: 'Choose when the event starts.',
          });
        } else if (VStartsAt <= VNow) {
          VCtx.addIssue({
            code: 'custom',
            path: ['startsAt'],
            message: 'The event must start in the future.',
          });
        }

        if (VDraft.endsAt && !VEndsAt) {
          VCtx.addIssue({
            code: 'custom',
            path: ['endsAt'],
            message: 'Enter a valid date.',
          });
        } else if (VStartsAt && VEndsAt && VEndsAt <= VStartsAt) {
          VCtx.addIssue({
            code: 'custom',
            path: ['endsAt'],
            message: 'The event must end after it starts.',
          });
        }
      }),
    );
}

function FParseLocalInput(VLocal: string): Date | null {
  if (!VLocal) return null;
  const VDate = new Date(VLocal);
  return Number.isNaN(VDate.getTime()) ? null : VDate;
}
