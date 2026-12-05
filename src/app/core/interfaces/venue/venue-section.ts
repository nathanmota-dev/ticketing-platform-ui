import { IVenueRow } from './venue-row';
import { TVenueSectionType } from './venue-section-type';

/** A section of a venue (`VenueSectionResponse`). */
export interface IVenueSection {
  id: string;
  name: string;
  type: TVenueSectionType;
  /** Number of places: the seat count for a seated section. */
  capacity: number;
  /** Empty for a general admission section. */
  rows: IVenueRow[];
}
