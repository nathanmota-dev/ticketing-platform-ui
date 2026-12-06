import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IEventTickets } from '../interfaces/ticket/event-tickets';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { ISectionSeats } from '../interfaces/ticket/section-seats';
import { ITicketBatch } from '../interfaces/ticket/ticket-batch';
import { FResolveUrl } from '../utils/http-utils';

/** HTTP calls of `/api/events/{eventId}/tickets`. Reading is public (drafts only for their organizer or an admin). */
@Injectable({ providedIn: 'root' })
export class CTicketHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.TicketEndpoint;

  MGetAvailability(VEventId: string): Observable<IEventTickets> {
    return this.VHttp.get<IEventTickets>(FResolveUrl(this.VEndpoint.List, { eventId: VEventId }));
  }

  MGetSectionSeats(VEventId: string, VSectionId: string): Observable<ISectionSeats> {
    return this.VHttp.get<ISectionSeats>(
      FResolveUrl(this.VEndpoint.BySection, { eventId: VEventId, sectionId: VSectionId }),
    );
  }

  MGenerate(VEventId: string, VRequest: IGenerateTicketsRequest): Observable<ITicketBatch[]> {
    return this.VHttp.post<ITicketBatch[]>(
      FResolveUrl(this.VEndpoint.Create, { eventId: VEventId }),
      VRequest,
    );
  }
}
