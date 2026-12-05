import { IVenueSectionRequest } from './venue-section-request';

/** Body of `POST /api/venues`. At most 200,000 seats in all. */
export interface ICreateVenueRequest {
  /** Up to 200 characters. */
  name: string;
  /** Up to 300 characters. */
  address: string;
  /** Up to 100 characters. */
  city: string;
  /** Up to 100 characters. */
  state: string;
  /** Up to 100 characters. */
  country: string;
  /** Between 1 and 100 sections, with different names. */
  sections: IVenueSectionRequest[];
}
