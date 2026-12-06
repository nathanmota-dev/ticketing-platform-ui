import { IVenueSection } from './venue-section';
import { IVenueSummary } from './venue-summary';

/** One venue with its sections (`VenueResponse`), sorted by name. */
export interface IVenue extends IVenueSummary {
  sections: IVenueSection[];
}
