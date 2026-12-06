import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateEventRequest } from '../interfaces/event/create-event-request';
import { IEvent } from '../interfaces/event/event';
import { IEventQuery } from '../interfaces/event/event-query';
import { IEventSummary } from '../interfaces/event/event-summary';
import { IMyEventsQuery } from '../interfaces/event/my-events-query';
import { IUpdateEventRequest } from '../interfaces/event/update-event-request';
import { FResolveUrl, FToHttpParams } from '../utils/http-utils';

/** HTTP calls of `/api/events`. Listing and reading are public; everything else needs admin or organizer. */
@Injectable({ providedIn: 'root' })
export class CEventHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.EventEndpoint;

  MList(VQuery?: IEventQuery): Observable<IPagedResponse<IEventSummary>> {
    return this.VHttp.get<IPagedResponse<IEventSummary>>(this.VEndpoint.List, {
      params: FToHttpParams(VQuery),
    });
  }

  MListMine(VQuery?: IMyEventsQuery): Observable<IPagedResponse<IEventSummary>> {
    return this.VHttp.get<IPagedResponse<IEventSummary>>(this.VEndpoint.Mine, {
      params: FToHttpParams(VQuery),
    });
  }

  MGet(VId: string): Observable<IEvent> {
    return this.VHttp.get<IEvent>(FResolveUrl(this.VEndpoint.Get, { id: VId }));
  }

  MCreate(VRequest: ICreateEventRequest): Observable<IEvent> {
    return this.VHttp.post<IEvent>(this.VEndpoint.Create, VRequest);
  }

  MUpdate(VId: string, VRequest: IUpdateEventRequest): Observable<IEvent> {
    return this.VHttp.put<IEvent>(FResolveUrl(this.VEndpoint.Update, { id: VId }), VRequest);
  }

  MDelete(VId: string): Observable<void> {
    return this.VHttp.delete<void>(FResolveUrl(this.VEndpoint.Delete, { id: VId }));
  }

  MPublish(VId: string): Observable<IEvent> {
    return this.VHttp.post<IEvent>(FResolveUrl(this.VEndpoint.Publish, { id: VId }), null);
  }

  MCancel(VId: string): Observable<IEvent> {
    return this.VHttp.post<IEvent>(FResolveUrl(this.VEndpoint.Cancel, { id: VId }), null);
  }
}
