import { inject, Injectable } from '@angular/core';
import { map, Observable, of, switchMap, tap } from 'rxjs';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateEventRequest } from '../interfaces/event/create-event-request';
import { IEvent } from '../interfaces/event/event';
import { IEventQuery } from '../interfaces/event/event-query';
import { IEventSummary } from '../interfaces/event/event-summary';
import { IMyEventsQuery } from '../interfaces/event/my-events-query';
import { IUpdateEventRequest } from '../interfaces/event/update-event-request';
import { CEventHttpService } from './event-http-service';
import { CToastService } from './toast-service';
import { CUploadFacade } from './upload-facade';

/** What the pages use to browse events and, for organizers and admins, to manage them. */
@Injectable({ providedIn: 'root' })
export class CEventFacade {
  private readonly VEventHttp = inject(CEventHttpService);
  private readonly VUpload = inject(CUploadFacade);
  private readonly VToast = inject(CToastService);

  /** Published events, for everyone. */
  MList(VQuery?: IEventQuery): Observable<IPagedResponse<IEventSummary>> {
    return this.VEventHttp.MList(VQuery);
  }

  /** The events the logged-in user created, in any status. An admin gets only their own too. */
  MListMine(VQuery?: IMyEventsQuery): Observable<IPagedResponse<IEventSummary>> {
    return this.VEventHttp.MListMine(VQuery);
  }

  MGet(VId: string): Observable<IEvent> {
    return this.VEventHttp.MGet(VId);
  }

  /** Creates a draft. With `VFlyer`, uploads it first and sends its key as `flyerKey`. */
  MCreate(VRequest: ICreateEventRequest, VFlyer?: File | null): Observable<IEvent> {
    return this.MWithFlyer(VRequest, VFlyer).pipe(
      switchMap((VBody) => this.VEventHttp.MCreate(VBody)),
      tap({
        next: () => this.VToast.MSuccess('Event saved as draft.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Replaces the event's fields. With `VFlyer`, uploads it first and sends its key as `flyerKey`. */
  MUpdate(VId: string, VRequest: IUpdateEventRequest, VFlyer?: File | null): Observable<IEvent> {
    return this.MWithFlyer(VRequest, VFlyer).pipe(
      switchMap((VBody) => this.VEventHttp.MUpdate(VId, VBody)),
      tap({
        next: () => this.VToast.MSuccess('Event updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Only for drafts (`InvalidEventStatus` otherwise): cancel a published event instead. */
  MDelete(VId: string): Observable<void> {
    return this.VEventHttp.MDelete(VId).pipe(
      tap({
        next: () => this.VToast.MSuccess('Event deleted.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Puts a draft on sale. Fails with `EventHasNoTickets` before tickets are generated, and `EventAlreadyStarted`. */
  MPublish(VId: string): Observable<IEvent> {
    return this.VEventHttp.MPublish(VId).pipe(
      tap({
        next: () => this.VToast.MSuccess('Event published.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  MCancel(VId: string): Observable<IEvent> {
    return this.VEventHttp.MCancel(VId).pipe(
      tap({
        next: () => this.VToast.MSuccess('Event cancelled.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  private MWithFlyer<T extends { flyerKey?: string | null }>(
    VRequest: T,
    VFlyer?: File | null,
  ): Observable<T> {
    if (!VFlyer) {
      return of(VRequest);
    }
    return this.VUpload.MUpload(VFlyer).pipe(map((VKey) => ({ ...VRequest, flyerKey: VKey })));
  }
}
