/** `seated`: numbered seats generated from rows. `general_admission`: no seats, only a capacity. */
export type TVenueSectionType = 'seated' | 'general_admission';

export const VVenueSectionTypes = {
  Seated: 'seated',
  GeneralAdmission: 'general_admission',
} as const satisfies Record<string, TVenueSectionType>;
