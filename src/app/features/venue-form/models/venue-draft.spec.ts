import { IVenueSection } from '../../../core/interfaces/venue/venue-section';
import {
  FEmptyVenueDetails,
  FHasErrors,
  FNewRowDraft,
  FNewSectionDraft,
  FNextRowLabel,
  FSectionCapacity,
  FSectionDraftFrom,
  FSectionsChange,
  FToSectionRequest,
  FValidateVenue,
  ISectionDraft,
} from './venue-draft';

const VDetails = {
  name: 'Arena Norte',
  address: 'Rua A, 100',
  city: 'Recife',
  state: 'PE',
  country: 'Brasil',
};

function FSeated(VName: string, VRows: [string, string][]): ISectionDraft {
  return {
    ...FNewSectionDraft('seated'),
    name: VName,
    rows: VRows.map(([VLabel, VSeats]) => FNewRowDraft(VLabel, VSeats)),
  };
}

function FFloor(VName: string, VCapacity: string): ISectionDraft {
  return { ...FNewSectionDraft('general_admission'), name: VName, capacity: VCapacity };
}

describe('venue draft', () => {
  it.each([
    [[], 'A'],
    [['A'], 'B'],
    [['Y', 'Z'], 'AA'],
    [['AZ'], 'BA'],
    [['ZZ'], 'AAA'],
    [['10'], ''],
  ])('labels the row after %j as %j', (VLabels, VNext) => {
    expect(FNextRowLabel(VLabels.map((VLabel) => FNewRowDraft(VLabel)))).toBe(VNext);
  });

  it('counts the places of each kind of section', () => {
    expect(FSectionCapacity(FFloor('Floor', '800'))).toBe(800);
    expect(
      FSectionCapacity(
        FSeated('Seats', [
          ['A', '20'],
          ['B', '18'],
          ['C', 'x'],
        ]),
      ),
    ).toBe(38);
  });

  it('sends a capacity for general admission and rows for seated', () => {
    expect(FToSectionRequest(FFloor(' Floor ', '800'))).toEqual({
      name: 'Floor',
      type: 'general_admission',
      capacity: 800,
    });
    expect(FToSectionRequest(FSeated('Seats', [[' A ', '20']]))).toEqual({
      name: 'Seats',
      type: 'seated',
      rows: [{ label: 'A', seatCount: 20 }],
    });
  });

  it('accepts a complete venue', () => {
    const VErrors = FValidateVenue(VDetails, [
      FFloor('Floor', '800'),
      FSeated('Seats', [['A', '20']]),
    ]);
    expect(FHasErrors(VErrors)).toBe(false);
  });

  it('reports missing details, no sections and bad sections next to their fields', () => {
    expect(FValidateVenue(FEmptyVenueDetails(), []).details).toEqual({
      name: 'Enter the name.',
      address: 'Enter the address.',
      city: 'Enter the city.',
      state: 'Enter the state.',
      country: 'Enter the country.',
    });
    expect(FValidateVenue(VDetails, []).sectionList).toBe('Add at least one section.');

    const VFloor = FFloor('Floor', '0');
    const VTwin = FFloor('floor', '10');
    const VSeats = FSeated('Seats', [
      ['A', '20'],
      ['a', '10'],
    ]);
    const VErrors = FValidateVenue(VDetails, [VFloor, VTwin, VSeats]);
    expect(VErrors.sections[VFloor.key]).toEqual({
      capacity: 'Enter a capacity between 1 and 1,000,000.',
    });
    expect(VErrors.sections[VTwin.key]).toEqual({
      name: 'Another section already uses this name.',
    });
    expect(VErrors.sections[VSeats.key]).toEqual({
      rows: 'Row labels must be different.',
      rowErrors: {
        [VSeats.rows[1].key]: { label: 'Duplicate row label.' },
      },
    });
  });

  it('lists the sections created, changed and removed while editing', () => {
    const VOriginal: IVenueSection[] = [
      { id: 's1', name: 'Floor', type: 'general_admission', capacity: 800, rows: [] },
      {
        id: 's2',
        name: 'Seats',
        type: 'seated',
        capacity: 20,
        rows: [{ label: 'A', seatCount: 20 }],
      },
      { id: 's3', name: 'VIP', type: 'general_admission', capacity: 50, rows: [] },
    ];
    const [VFloor, VSeats] = VOriginal.map(FSectionDraftFrom);
    const VChange = FSectionsChange(VOriginal, [
      VFloor,
      { ...VSeats, rows: [...VSeats.rows, FNewRowDraft('B', '20')] },
      FFloor('Lawn', '300'),
    ]);

    expect(VChange).toEqual({
      created: [{ name: 'Lawn', type: 'general_admission', capacity: 300 }],
      updated: [
        {
          id: 's2',
          request: {
            name: 'Seats',
            type: 'seated',
            rows: [
              { label: 'A', seatCount: 20 },
              { label: 'B', seatCount: 20 },
            ],
          },
        },
      ],
      removedIds: ['s3'],
    });
  });
});
