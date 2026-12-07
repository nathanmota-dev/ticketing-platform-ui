import * as z from 'zod/mini';
import { FTrimmedRequiredSchema } from '../../../core/schemas/common-schemas';
import {
  ISectionDraft,
  ISectionErrors,
  IVenueFormErrors,
  TVenueDetailsDraft,
  TVenueDetailsField,
} from '../models/venue-draft';

export const VVenueLimits = {
  NameMax: 200,
  AddressMax: 300,
  CityMax: 100,
  StateMax: 100,
  CountryMax: 100,
  SectionNameMax: 100,
  RowLabelMax: 10,
  MaxSections: 100,
  MaxRows: 500,
  MaxSeatsPerRow: 1000,
  MaxCapacity: 1_000_000,
} as const;

export const VVenueDetailsSchema = z.object({
  name: FTrimmedRequiredSchema(
    'Enter the name.',
    VVenueLimits.NameMax,
    `Use up to ${VVenueLimits.NameMax} characters.`,
  ),
  address: FTrimmedRequiredSchema(
    'Enter the address.',
    VVenueLimits.AddressMax,
    `Use up to ${VVenueLimits.AddressMax} characters.`,
  ),
  city: FTrimmedRequiredSchema(
    'Enter the city.',
    VVenueLimits.CityMax,
    `Use up to ${VVenueLimits.CityMax} characters.`,
  ),
  state: FTrimmedRequiredSchema(
    'Enter the state.',
    VVenueLimits.StateMax,
    `Use up to ${VVenueLimits.StateMax} characters.`,
  ),
  country: FTrimmedRequiredSchema(
    'Enter the country.',
    VVenueLimits.CountryMax,
    `Use up to ${VVenueLimits.CountryMax} characters.`,
  ),
});

const VRowSchema = z.object({
  key: z.number(),
  label: z.string(),
  seatCount: z.string(),
});

const VSectionSchema = z
  .object({
    key: z.number(),
    id: z.nullable(z.string()),
    name: FTrimmedRequiredSchema(
      'Enter the section name.',
      VVenueLimits.SectionNameMax,
      `Use up to ${VVenueLimits.SectionNameMax} characters.`,
    ),
    type: z.enum(['seated', 'general_admission']),
    capacity: z.string(),
    rows: z.array(VRowSchema),
  })
  .check(
    z.superRefine((VSection, VCtx) => {
      if (VSection.type === 'general_admission') {
        const VCapacity = FToInt(VSection.capacity);
        if (VCapacity === null || VCapacity < 1 || VCapacity > VVenueLimits.MaxCapacity) {
          VCtx.addIssue({
            code: 'custom',
            path: ['capacity'],
            message: 'Enter a capacity between 1 and 1,000,000.',
          });
        }
        return;
      }

      if (VSection.rows.length === 0) {
        VCtx.addIssue({
          code: 'custom',
          path: ['rows'],
          message: 'Add at least one row.',
        });
        return;
      }
      if (VSection.rows.length > VVenueLimits.MaxRows) {
        VCtx.addIssue({
          code: 'custom',
          path: ['rows'],
          message: `Use up to ${VVenueLimits.MaxRows} rows.`,
        });
        return;
      }

      const VSeenLabels = new Set<string>();
      let VHasInvalidLabel = false;
      let VHasDuplicateLabel = false;
      let VHasInvalidSeats = false;

      for (let VIndex = 0; VIndex < VSection.rows.length; VIndex++) {
        const VRow = VSection.rows[VIndex];
        const VLabel = VRow.label.trim();
        if (!VLabel || VLabel.length > VVenueLimits.RowLabelMax) {
          VHasInvalidLabel = true;
          VCtx.addIssue({
            code: 'custom',
            path: ['rows', VIndex, 'label'],
            message: 'Use 1 to 10 characters.',
          });
        } else {
          const VLower = VLabel.toLowerCase();
          if (VSeenLabels.has(VLower)) {
            VHasDuplicateLabel = true;
            VCtx.addIssue({
              code: 'custom',
              path: ['rows', VIndex, 'label'],
              message: 'Duplicate row label.',
            });
          }
          VSeenLabels.add(VLower);
        }

        const VSeats = FToInt(VRow.seatCount);
        if (VSeats === null || VSeats < 1 || VSeats > VVenueLimits.MaxSeatsPerRow) {
          VHasInvalidSeats = true;
          VCtx.addIssue({
            code: 'custom',
            path: ['rows', VIndex, 'seatCount'],
            message: '1–1,000 seats.',
          });
        }
      }

      if (VHasInvalidLabel) {
        VCtx.addIssue({
          code: 'custom',
          path: ['rows'],
          message: 'Give every row a label of up to 10 characters.',
        });
      } else if (VHasDuplicateLabel) {
        VCtx.addIssue({
          code: 'custom',
          path: ['rows'],
          message: 'Row labels must be different.',
        });
      } else if (VHasInvalidSeats) {
        VCtx.addIssue({
          code: 'custom',
          path: ['rows'],
          message: 'Each row needs between 1 and 1,000 seats.',
        });
      }
    }),
  );

export const VVenueSchema = z
  .object({
    details: VVenueDetailsSchema,
    sections: z.array(VSectionSchema).check(
      z.minLength(1, 'Add at least one section.'),
      z.maxLength(
        VVenueLimits.MaxSections,
        `A venue can have up to ${VVenueLimits.MaxSections} sections.`,
      ),
    ),
  })
  .check(
    z.superRefine((VVenue, VCtx) => {
      const VNames = new Set<string>();
      for (let VIndex = 0; VIndex < VVenue.sections.length; VIndex++) {
        const VName = VVenue.sections[VIndex].name.trim().toLowerCase();
        if (!VName) {
          continue;
        }
        if (VNames.has(VName)) {
          VCtx.addIssue({
            code: 'custom',
            path: ['sections', VIndex, 'name'],
            message: 'Another section already uses this name.',
          });
        }
        VNames.add(VName);
      }
    }),
  );

/** Runs `VVenueSchema` and maps nested Zod issues onto `details`, `sections[key]`, and per-row fields. */
export function FValidateVenueSchema(
  VDetails: TVenueDetailsDraft,
  VSections: ISectionDraft[],
): IVenueFormErrors {
  const VErrors: IVenueFormErrors = { details: {}, sections: {}, sectionList: '' };
  const VResult = VVenueSchema.safeParse({ details: VDetails, sections: VSections });
  if (VResult.success) {
    return VErrors;
  }

  for (const VIssue of VResult.error.issues) {
    const [VRoot, VSecond, VThird, VFourth, VFifth] = VIssue.path;

    if (VRoot === 'details' && typeof VSecond === 'string') {
      const VField = VSecond as TVenueDetailsField;
      if (!VErrors.details[VField]) {
        VErrors.details[VField] = VIssue.message;
      }
      continue;
    }

    if (VRoot === 'sections' && VSecond === undefined) {
      if (!VErrors.sectionList) {
        VErrors.sectionList = VIssue.message;
      }
      continue;
    }

    if (VRoot === 'sections' && typeof VSecond === 'number') {
      const VSection = VSections[VSecond];
      if (!VSection) {
        continue;
      }
      const VSectionErrors: ISectionErrors = (VErrors.sections[VSection.key] ??= {});

      if (VThird === 'name' && !VSectionErrors.name) {
        VSectionErrors.name = VIssue.message;
      } else if (VThird === 'capacity' && !VSectionErrors.capacity) {
        VSectionErrors.capacity = VIssue.message;
      } else if (VThird === 'rows' && VFourth === undefined && !VSectionErrors.rows) {
        VSectionErrors.rows = VIssue.message;
      } else if (
        VThird === 'rows' &&
        typeof VFourth === 'number' &&
        (VFifth === 'label' || VFifth === 'seatCount')
      ) {
        const VRow = VSection.rows[VFourth];
        if (!VRow) {
          continue;
        }
        const VRowErrors = (VSectionErrors.rowErrors ??= {});
        const VCurrent = (VRowErrors[VRow.key] ??= {});
        if (!VCurrent[VFifth]) {
          VCurrent[VFifth] = VIssue.message;
        }
      }
    }
  }

  return VErrors;
}

function FToInt(VValue: string): number | null {
  const VTrimmed = VValue.trim();
  return /^\d+$/.test(VTrimmed) ? Number(VTrimmed) : null;
}
