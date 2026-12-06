import { IVenueRowRequest } from './venue-row-request';
import { TVenueSectionType } from './venue-section-type';

/**
 * A section in `POST /api/venues`, and the body of `POST /api/venues/{id}/sections`
 * and `PUT /api/venues/{id}/sections/{sectionId}`.
 * A `general_admission` section takes `capacity` and no rows; a `seated` one takes `rows` and no capacity.
 */
export interface IVenueSectionRequest {
  /** Up to 100 characters, different from the venue's other sections. */
  name: string;
  type: TVenueSectionType;
  /** Between 1 and 1,000,000. Only for `general_admission`. */
  capacity?: number | null;
  /** Up to 500 rows. Only for `seated`. */
  rows?: IVenueRowRequest[] | null;
}
