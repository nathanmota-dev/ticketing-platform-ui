import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { ITicketBatch } from '../interfaces/ticket/ticket-batch';
import { CTicketHttpService } from './ticket-http-service';

/** What the organizer pages use to put an event's tickets on sale. */
@Injectable({ providedIn: 'root' })
export class CTicketFacade {
  private readonly VTicketHttp = inject(CTicketHttpService);

  /**
   * Creates a new batch for each section, on draft and published events that haven't started.
   * Can run again later to open a new batch, at another price, with the places left.
   */
  MGenerate(VEventId: string, VRequest: IGenerateTicketsRequest): Observable<ITicketBatch[]> {
    return this.VTicketHttp.MGenerate(VEventId, VRequest);
  }
}
