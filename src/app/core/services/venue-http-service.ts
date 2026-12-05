import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateVenueRequest } from '../interfaces/venue/create-venue-request';
import { IUpdateVenueRequest } from '../interfaces/venue/update-venue-request';
import { IVenue } from '../interfaces/venue/venue';
import { IVenueQuery } from '../interfaces/venue/venue-query';
import { IVenueSection } from '../interfaces/venue/venue-section';
import { IVenueSectionRequest } from '../interfaces/venue/venue-section-request';
import { IVenueSummary } from '../interfaces/venue/venue-summary';
import { FResolveUrl, FToHttpParams } from '../utils/http-utils';

/** HTTP calls of `/api/venues` and its sections. Listing and reading are public; writing needs admin or organizer. */
@Injectable({ providedIn: 'root' })
export class CVenueHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.VenueEndpoint;

  MList(VQuery?: IVenueQuery): Observable<IPagedResponse<IVenueSummary>> {
    return this.VHttp.get<IPagedResponse<IVenueSummary>>(this.VEndpoint.List, {
      params: FToHttpParams(VQuery),
    });
  }

  MGet(VId: string): Observable<IVenue> {
    return this.VHttp.get<IVenue>(FResolveUrl(this.VEndpoint.Get, { id: VId }));
  }

  MCreate(VRequest: ICreateVenueRequest): Observable<IVenue> {
    return this.VHttp.post<IVenue>(this.VEndpoint.Create, VRequest);
  }

  MUpdate(VId: string, VRequest: IUpdateVenueRequest): Observable<IVenue> {
    return this.VHttp.put<IVenue>(FResolveUrl(this.VEndpoint.Update, { id: VId }), VRequest);
  }

  MDelete(VId: string): Observable<void> {
    return this.VHttp.delete<void>(FResolveUrl(this.VEndpoint.Delete, { id: VId }));
  }

  MCreateSection(VId: string, VRequest: IVenueSectionRequest): Observable<IVenueSection> {
    return this.VHttp.post<IVenueSection>(
      FResolveUrl(this.VEndpoint.CreateSection, { id: VId }),
      VRequest,
    );
  }

  MUpdateSection(
    VId: string,
    VSectionId: string,
    VRequest: IVenueSectionRequest,
  ): Observable<IVenueSection> {
    return this.VHttp.put<IVenueSection>(
      FResolveUrl(this.VEndpoint.UpdateSection, { id: VId, sectionId: VSectionId }),
      VRequest,
    );
  }

  MDeleteSection(VId: string, VSectionId: string): Observable<void> {
    return this.VHttp.delete<void>(
      FResolveUrl(this.VEndpoint.DeleteSection, { id: VId, sectionId: VSectionId }),
    );
  }
}
