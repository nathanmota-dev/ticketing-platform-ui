import { inject, Injectable } from '@angular/core';
import { concat, last, Observable, switchMap, tap } from 'rxjs';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateVenueRequest } from '../interfaces/venue/create-venue-request';
import { IUpdateVenueRequest } from '../interfaces/venue/update-venue-request';
import { IVenue } from '../interfaces/venue/venue';
import { IVenueQuery } from '../interfaces/venue/venue-query';
import { IVenueSection } from '../interfaces/venue/venue-section';
import { IVenueSectionRequest } from '../interfaces/venue/venue-section-request';
import { IVenueSectionsChange } from '../interfaces/venue/venue-sections-change';
import { IVenueSummary } from '../interfaces/venue/venue-summary';
import { CToastService } from './toast-service';
import { CVenueHttpService } from './venue-http-service';

/** What the pages use to list and manage venues and their sections. */
@Injectable({ providedIn: 'root' })
export class CVenueFacade {
  private readonly VVenueHttp = inject(CVenueHttpService);
  private readonly VToast = inject(CToastService);

  MList(VQuery?: IVenueQuery): Observable<IPagedResponse<IVenueSummary>> {
    return this.VVenueHttp.MList(VQuery);
  }

  MGet(VId: string): Observable<IVenue> {
    return this.VVenueHttp.MGet(VId);
  }

  MCreate(VRequest: ICreateVenueRequest): Observable<IVenue> {
    return this.VVenueHttp.MCreate(VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('Venue created.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Changes the venue's own fields. Sections change with `MCreateSection`, `MUpdateSection` and `MDeleteSection`. */
  MUpdate(VId: string, VRequest: IUpdateVenueRequest): Observable<IVenue> {
    return this.VVenueHttp.MUpdate(VId, VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('Venue updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Fails with `VenueHasUpcomingEvents` while an upcoming event uses the venue. */
  MDelete(VId: string): Observable<void> {
    return this.VVenueHttp.MDelete(VId).pipe(
      tap({
        next: () => this.VToast.MSuccess('Venue deleted.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  MCreateSection(VId: string, VRequest: IVenueSectionRequest): Observable<IVenueSection> {
    return this.VVenueHttp.MCreateSection(VId, VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('Section created.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  MUpdateSection(
    VId: string,
    VSectionId: string,
    VRequest: IVenueSectionRequest,
  ): Observable<IVenueSection> {
    return this.VVenueHttp.MUpdateSection(VId, VSectionId, VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('Section updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Fails with `LastVenueSection` for the only section, and `SectionHasTickets` once tickets exist. */
  MDeleteSection(VId: string, VSectionId: string): Observable<void> {
    return this.VVenueHttp.MDeleteSection(VId, VSectionId).pipe(
      tap({
        next: () => this.VToast.MSuccess('Section deleted.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /**
   * Saves an edited venue: its fields, then the sections created, changed and removed, one request at a time,
   * and emits the venue as it ends up. Sections are created before any is removed, so replacing the only
   * section doesn't fail with `LastVenueSection`. Stops at the first failure; what ran before it stays saved.
   */
  MUpdateWithSections(
    VId: string,
    VRequest: IUpdateVenueRequest,
    VChange: IVenueSectionsChange,
  ): Observable<IVenue> {
    return concat(
      this.VVenueHttp.MUpdate(VId, VRequest),
      ...VChange.created.map((VSection) => this.VVenueHttp.MCreateSection(VId, VSection)),
      ...VChange.updated.map((VSection) =>
        this.VVenueHttp.MUpdateSection(VId, VSection.id, VSection.request),
      ),
      ...VChange.removedIds.map((VSectionId) => this.VVenueHttp.MDeleteSection(VId, VSectionId)),
    ).pipe(
      last(null, null),
      switchMap(() => this.VVenueHttp.MGet(VId)),
      tap({
        next: () => this.VToast.MSuccess('Venue updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }
}
