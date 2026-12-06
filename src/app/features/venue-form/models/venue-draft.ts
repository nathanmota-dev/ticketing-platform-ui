import { IUpdateVenueRequest } from '../../../core/interfaces/venue/update-venue-request';
import { IVenue } from '../../../core/interfaces/venue/venue';
import { IVenueSection } from '../../../core/interfaces/venue/venue-section';
import { IVenueSectionRequest } from '../../../core/interfaces/venue/venue-section-request';
import { IVenueSectionsChange } from '../../../core/interfaces/venue/venue-sections-change';
import { TVenueSectionType } from '../../../core/interfaces/venue/venue-section-type';

/** A row of a seated section as typed in the form. Numbers stay text until the form is sent. */
export interface IRowDraft {
  key: number;
  label: string;
  seatCount: string;
}

/** A section as typed in the form. `id` is set for a section that already exists in the API. */
export interface ISectionDraft {
  key: number;
  id: string | null;
  name: string;
  type: TVenueSectionType;
  capacity: string;
  rows: IRowDraft[];
}

export type TVenueDetailsDraft = IUpdateVenueRequest;
export type TVenueDetailsField = keyof TVenueDetailsDraft;

export interface ISectionErrors {
  name?: string;
  capacity?: string;
  rows?: string;
}

export interface IVenueFormErrors {
  details: Partial<Record<TVenueDetailsField, string>>;
  /** By section `key`. */
  sections: Record<number, ISectionErrors>;
  /** Problem with the section list as a whole. */
  sectionList: string;
}

export const VVenueDetailsFields: {
  field: TVenueDetailsField;
  label: string;
  maxLength: number;
}[] = [
  { field: 'name', label: 'Name', maxLength: 200 },
  { field: 'address', label: 'Address', maxLength: 300 },
  { field: 'city', label: 'City', maxLength: 100 },
  { field: 'state', label: 'State', maxLength: 100 },
  { field: 'country', label: 'Country', maxLength: 100 },
];

export const VSectionTypes: { type: TVenueSectionType; label: string }[] = [
  { type: 'seated', label: 'Seated' },
  { type: 'general_admission', label: 'General admission' },
];

const VMaxSections = 100;
const VMaxRows = 500;
const VMaxSeatsPerRow = 1000;
const VMaxCapacity = 1_000_000;

let VNextKey = 0;

export function FEmptyVenueDetails(): TVenueDetailsDraft {
  return { name: '', address: '', city: '', state: '', country: '' };
}

export function FVenueDetailsFrom(VVenue: IVenue): TVenueDetailsDraft {
  const { name, address, city, state, country } = VVenue;
  return { name, address, city, state, country };
}

export function FNewSectionDraft(VType: TVenueSectionType = 'general_admission'): ISectionDraft {
  return {
    key: ++VNextKey,
    id: null,
    name: '',
    type: VType,
    capacity: '',
    rows: VType === 'seated' ? [FNewRowDraft('A')] : [],
  };
}

export function FNewRowDraft(VLabel: string, VSeatCount = ''): IRowDraft {
  return { key: ++VNextKey, label: VLabel, seatCount: VSeatCount };
}

export function FSectionDraftFrom(VSection: IVenueSection): ISectionDraft {
  return {
    key: ++VNextKey,
    id: VSection.id,
    name: VSection.name,
    type: VSection.type,
    capacity: VSection.type === 'general_admission' ? String(VSection.capacity) : '',
    rows: VSection.rows.map((VRow) => FNewRowDraft(VRow.label, String(VRow.seatCount))),
  };
}

/** The next row label after the last one: A → B, Z → AA. Empty when the last label isn't letters. */
export function FNextRowLabel(VRows: IRowDraft[]): string {
  if (VRows.length === 0) {
    return 'A';
  }
  const VLast = VRows[VRows.length - 1].label.trim().toUpperCase();
  if (!/^[A-Z]+$/.test(VLast)) {
    return '';
  }

  const VLetters = VLast.split('');
  let VIndex = VLetters.length - 1;
  while (VIndex >= 0 && VLetters[VIndex] === 'Z') {
    VLetters[VIndex] = 'A';
    VIndex--;
  }
  if (VIndex < 0) {
    return 'A' + VLetters.join('');
  }
  VLetters[VIndex] = String.fromCharCode(VLetters[VIndex].charCodeAt(0) + 1);
  return VLetters.join('');
}

/** Places in the section: its capacity, or the sum of its rows' seats. Invalid numbers count as 0. */
export function FSectionCapacity(VSection: ISectionDraft): number {
  if (VSection.type === 'general_admission') {
    return FToInt(VSection.capacity) ?? 0;
  }
  return VSection.rows.reduce((VTotal, VRow) => VTotal + (FToInt(VRow.seatCount) ?? 0), 0);
}

export function FToSectionRequest(VSection: ISectionDraft): IVenueSectionRequest {
  return VSection.type === 'general_admission'
    ? { name: VSection.name.trim(), type: VSection.type, capacity: FToInt(VSection.capacity) }
    : {
        name: VSection.name.trim(),
        type: VSection.type,
        rows: VSection.rows.map((VRow) => ({
          label: VRow.label.trim(),
          seatCount: FToInt(VRow.seatCount) ?? 0,
        })),
      };
}

export function FTrimDetails(VDetails: TVenueDetailsDraft): TVenueDetailsDraft {
  return Object.fromEntries(
    Object.entries(VDetails).map(([VKey, VValue]) => [VKey, VValue.trim()]),
  ) as TVenueDetailsDraft;
}

/** The same checks the API runs, so most mistakes show next to their field before anything is sent. */
export function FValidateVenue(
  VDetails: TVenueDetailsDraft,
  VSections: ISectionDraft[],
): IVenueFormErrors {
  const VErrors: IVenueFormErrors = { details: {}, sections: {}, sectionList: '' };

  for (const { field, label, maxLength } of VVenueDetailsFields) {
    const VValue = VDetails[field].trim();
    if (!VValue) VErrors.details[field] = `Enter the ${label.toLowerCase()}.`;
    else if (VValue.length > maxLength)
      VErrors.details[field] = `Use up to ${maxLength} characters.`;
  }

  if (VSections.length === 0) VErrors.sectionList = 'Add at least one section.';
  else if (VSections.length > VMaxSections)
    VErrors.sectionList = `A venue can have up to ${VMaxSections} sections.`;

  const VNames = new Set<string>();
  for (const VSection of VSections) {
    const VSectionErrors = FValidateSection(VSection, VNames);
    if (Object.keys(VSectionErrors).length > 0) VErrors.sections[VSection.key] = VSectionErrors;
  }
  return VErrors;
}

export function FHasErrors(VErrors: IVenueFormErrors): boolean {
  return (
    Object.keys(VErrors.details).length > 0 ||
    Object.keys(VErrors.sections).length > 0 ||
    VErrors.sectionList !== ''
  );
}

/**
 * What to send to save an edited venue: new sections, existing ones whose fields changed,
 * and the ids of the ones removed from the form.
 */
export function FSectionsChange(
  VOriginal: IVenueSection[],
  VSections: ISectionDraft[],
): IVenueSectionsChange {
  const VById = new Map(VOriginal.map((VSection) => [VSection.id, VSection]));
  const VKeptIds = new Set(VSections.flatMap((VSection) => (VSection.id ? [VSection.id] : [])));

  return {
    created: VSections.filter((VSection) => !VSection.id).map(FToSectionRequest),
    updated: VSections.flatMap((VSection) => {
      const VBefore = VSection.id ? VById.get(VSection.id) : undefined;
      if (!VBefore) return [];
      const VRequest = FToSectionRequest(VSection);
      return FSameSection(VBefore, VRequest) ? [] : [{ id: VBefore.id, request: VRequest }];
    }),
    removedIds: VOriginal.filter((VSection) => !VKeptIds.has(VSection.id)).map(
      (VSection) => VSection.id,
    ),
  };
}

function FValidateSection(VSection: ISectionDraft, VNames: Set<string>): ISectionErrors {
  const VErrors: ISectionErrors = {};
  const VName = VSection.name.trim();
  if (!VName) VErrors.name = 'Enter the section name.';
  else if (VName.length > 100) VErrors.name = 'Use up to 100 characters.';
  else if (VNames.has(VName.toLowerCase()))
    VErrors.name = 'Another section already uses this name.';
  VNames.add(VName.toLowerCase());

  if (VSection.type === 'general_admission') {
    const VCapacity = FToInt(VSection.capacity);
    if (VCapacity === null || VCapacity < 1 || VCapacity > VMaxCapacity) {
      VErrors.capacity = 'Enter a capacity between 1 and 1,000,000.';
    }
    return VErrors;
  }

  if (VSection.rows.length === 0) VErrors.rows = 'Add at least one row.';
  else if (VSection.rows.length > VMaxRows) VErrors.rows = `Use up to ${VMaxRows} rows.`;
  else if (VSection.rows.some((VRow) => !VRow.label.trim() || VRow.label.trim().length > 10))
    VErrors.rows = 'Give every row a label of up to 10 characters.';
  else if (
    new Set(VSection.rows.map((VRow) => VRow.label.trim().toLowerCase())).size !==
    VSection.rows.length
  )
    VErrors.rows = 'Row labels must be different.';
  else if (
    VSection.rows.some((VRow) => {
      const VSeats = FToInt(VRow.seatCount);
      return VSeats === null || VSeats < 1 || VSeats > VMaxSeatsPerRow;
    })
  )
    VErrors.rows = 'Each row needs between 1 and 1,000 seats.';
  return VErrors;
}

function FSameSection(VBefore: IVenueSection, VRequest: IVenueSectionRequest): boolean {
  if (VBefore.name !== VRequest.name || VBefore.type !== VRequest.type) return false;
  if (VRequest.type === 'general_admission') return VBefore.capacity === VRequest.capacity;
  const VRows = VRequest.rows ?? [];
  return (
    VBefore.rows.length === VRows.length &&
    VBefore.rows.every(
      (VRow, VIndex) =>
        VRow.label === VRows[VIndex].label && VRow.seatCount === VRows[VIndex].seatCount,
    )
  );
}

function FToInt(VValue: string): number | null {
  const VTrimmed = VValue.trim();
  return /^\d+$/.test(VTrimmed) ? Number(VTrimmed) : null;
}
