import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IEventTickets } from '../interfaces/ticket/event-tickets';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { ISeatChange, TSeatStreamEvent } from '../interfaces/ticket/seat-change';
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

  /** Opens the Server-Sent Events stream of seat changes for a published event and closes it on unsubscribe. */
  MStreamSeatChanges(VEventId: string): Observable<TSeatStreamEvent> {
    const VUrl = FResolveUrl(this.VEndpoint.Stream, { eventId: VEventId });
    return new Observable<TSeatStreamEvent>((VSubscriber) => {
      if (typeof EventSource === 'undefined') {
        return undefined;
      }

      const VSource = new EventSource(VUrl, { withCredentials: true });

      const FOnReady = (VEvent: MessageEvent<string>) => {
        const VData = FParseJson<{ eventId?: string }>(VEvent.data);
        VSubscriber.next({ type: 'ready', eventId: VData?.eventId ?? VEventId });
      };
      const FOnSeats = (VEvent: MessageEvent<string>) => {
        const VChange = FParseJson<ISeatChange>(VEvent.data);
        if (VChange && Array.isArray(VChange.seats)) {
          VSubscriber.next({ type: 'seats', change: VChange });
        }
      };
      const FOnResync = (VEvent: MessageEvent<string>) => {
        const VData = FParseJson<{ reason?: string }>(VEvent.data);
        VSubscriber.next({ type: 'resync', reason: VData?.reason ?? 'unknown' });
      };
      const FOnHeartbeat = () => {
        VSubscriber.next({ type: 'heartbeat' });
      };
      const FOnError = () => {
        VSubscriber.next({ type: 'reconnecting' });
      };

      VSource.addEventListener('ready', FOnReady as EventListener);
      VSource.addEventListener('seats', FOnSeats as EventListener);
      VSource.addEventListener('resync', FOnResync as EventListener);
      VSource.addEventListener('heartbeat', FOnHeartbeat);
      VSource.addEventListener('error', FOnError);

      return () => {
        VSource.removeEventListener('ready', FOnReady as EventListener);
        VSource.removeEventListener('seats', FOnSeats as EventListener);
        VSource.removeEventListener('resync', FOnResync as EventListener);
        VSource.removeEventListener('heartbeat', FOnHeartbeat);
        VSource.removeEventListener('error', FOnError);
        VSource.close();
      };
    });
  }
}

function FParseJson<TValue>(VRaw: string): TValue | null {
  try {
    return JSON.parse(VRaw) as TValue;
  } catch {
    return null;
  }
}
