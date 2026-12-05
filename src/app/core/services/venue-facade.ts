import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateVenueRequest } from '../interfaces/venue/create-venue-request';
import { IUpdateVenueRequest } from '../interfaces/venue/update-venue-request';
import { IVenue } from '../interfaces/venue/venue';
import { IVenueQuery } from '../interfaces/venue/venue-query';
import { IVenueSection } from '../interfaces/venue/venue-section';
import { IVenueSectionRequest } from '../interfaces/venue/venue-section-request';
import { IVenueSummary } from '../interfaces/venue/venue-summary';
import { CVenueHttpService } from './venue-http-service';

/** What the pages use to list and manage venues and their sections. */
@Injectable({ providedIn: 'root' })
export class CVenueFacade {
  private readonly VVenueHttp = inject(CVenueHttpService);

  MList(VQuery?: IVenueQuery): Observable<IPagedResponse<IVenueSummary>> {
    return this.VVenueHttp.MList(VQuery);
  }

  MGet(VId: string): Observable<IVenue> {
    return this.VVenueHttp.MGet(VId);
  }

  MCreate(VRequest: ICreateVenueRequest): Observable<IVenue> {
    return this.VVenueHttp.MCreate(VRequest);
  }

  /** Changes the venue's own fields. Sections change with `MCreateSection`, `MUpdateSection` and `MDeleteSection`. */
  MUpdate(VId: string, VRequest: IUpdateVenueRequest): Observable<IVenue> {
    return this.VVenueHttp.MUpdate(VId, VRequest);
  }

  /** Fails with `VenueHasUpcomingEvents` while an upcoming event uses the venue. */
  MDelete(VId: string): Observable<void> {
    return this.VVenueHttp.MDelete(VId);
  }

  MCreateSection(VId: string, VRequest: IVenueSectionRequest): Observable<IVenueSection> {
    return this.VVenueHttp.MCreateSection(VId, VRequest);
  }

  MUpdateSection(
    VId: string,
    VSectionId: string,
    VRequest: IVenueSectionRequest,
  ): Observable<IVenueSection> {
    return this.VVenueHttp.MUpdateSection(VId, VSectionId, VRequest);
  }

  /** Fails with `LastVenueSection` for the only section, and `SectionHasTickets` once tickets exist. */
  MDeleteSection(VId: string, VSectionId: string): Observable<void> {
    return this.VVenueHttp.MDeleteSection(VId, VSectionId);
  }
}
