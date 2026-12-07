import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IWaitingQueueStatus } from '../interfaces/waiting-queue/waiting-queue-response';

/** HTTP calls of `/api/waiting-queue`. Every call requires a logged-in session. */
@Injectable({ providedIn: 'root' })
export class CWaitingQueueHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.WaitingQueueEndpoint;

  MJoin(): Observable<IWaitingQueueStatus> {
    return this.VHttp.post<IWaitingQueueStatus>(this.VEndpoint.Join, {});
  }

  MGetStatus(): Observable<IWaitingQueueStatus> {
    return this.VHttp.get<IWaitingQueueStatus>(this.VEndpoint.Me);
  }

  MLeave(): Observable<void> {
    return this.VHttp.delete<void>(this.VEndpoint.Me);
  }
}
