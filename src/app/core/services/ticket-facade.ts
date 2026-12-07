import { inject, Injectable } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { IEventTickets } from '../interfaces/ticket/event-tickets';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { TSeatStreamEvent } from '../interfaces/ticket/seat-change';
import { ISectionSeats } from '../interfaces/ticket/section-seats';
import { ITicketBatch } from '../interfaces/ticket/ticket-batch';
import { ITicketBatchRequest } from '../interfaces/ticket/ticket-batch-request';
import { CTicketHttpService } from './ticket-http-service';
import { CToastService } from './toast-service';

/** What the pages use to see an event's tickets and, for organizers, to put them on sale. */
@Injectable({ providedIn: 'root' })
export class CTicketFacade {
  private readonly VTicketHttp = inject(CTicketHttpService);
  private readonly VToast = inject(CToastService);

  /** Batches, tickets and the batch on sale of every section of the event's venue. */
  MGetAvailability(VEventId: string): Observable<IEventTickets> {
    return this.VTicketHttp.MGetAvailability(VEventId);
  }

  /** One section of the event with its full seat map (`seats` is empty for `general_admission`). */
  MGetSectionSeats(VEventId: string, VSectionId: string): Observable<ISectionSeats> {
    return this.VTicketHttp.MGetSectionSeats(VEventId, VSectionId);
  }

  /** Real-time SSE stream of seat changes (`ready`, `seats`, `resync`, `heartbeat`) for a published event. */
  MStreamSeatChanges(VEventId: string): Observable<TSeatStreamEvent> {
    return this.VTicketHttp.MStreamSeatChanges(VEventId);
  }

  /** Labels of the rows of a seated section that still have a seat without a ticket, in the venue's order. */
  MGetFreeRows(VEventId: string, VSectionId: string): Observable<string[]> {
    return this.VTicketHttp.MGetSectionSeats(VEventId, VSectionId).pipe(
      map((VSection) => [
        ...new Set(
          VSection.seats.filter((VSeat) => VSeat.ticketId === null).map((VSeat) => VSeat.row),
        ),
      ]),
    );
  }

  /**
   * Creates a new batch for each section, on draft and published events that haven't started.
   * Can run again later to open a new batch, at another price, with the places left.
   */
  MGenerate(VEventId: string, VRequest: IGenerateTicketsRequest): Observable<ITicketBatch[]> {
    return this.VTicketHttp.MGenerate(VEventId, VRequest).pipe(
      tap({
        next: (VBatches) =>
          this.VToast.MSuccess(
            VBatches.length > 1 ? 'Ticket batches created.' : 'Ticket batch created.',
          ),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Creates the next batch of one section. The API takes each section at most once per call. */
  MAddBatch(VEventId: string, VBatch: ITicketBatchRequest): Observable<ITicketBatch> {
    return this.MGenerate(VEventId, { sections: [VBatch] }).pipe(map(([VCreated]) => VCreated));
  }
}
