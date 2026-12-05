import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { ITicketBatch } from '../interfaces/ticket/ticket-batch';
import { FResolveUrl } from '../utils/http-utils';

/** HTTP calls of `/api/events/{eventId}/tickets` for organizers. */
@Injectable({ providedIn: 'root' })
export class CTicketHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.TicketEndpoint;

  MGenerate(VEventId: string, VRequest: IGenerateTicketsRequest): Observable<ITicketBatch[]> {
    return this.VHttp.post<ITicketBatch[]>(
      FResolveUrl(this.VEndpoint.Create, { eventId: VEventId }),
      VRequest,
    );
  }
}
