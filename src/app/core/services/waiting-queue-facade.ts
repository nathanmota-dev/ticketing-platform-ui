import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { IWaitingQueueStatus } from '../interfaces/waiting-queue/waiting-queue-response';
import { CToastService } from './toast-service';
import { CWaitingQueueHttpService } from './waiting-queue-http-service';

/**
 * Manages the buyer's position or admission pass in the global virtual waiting queue.
 * Holding the latest status in a signal lets the guard and the waiting-line page hand off without duplicating `POST`.
 */
@Injectable({ providedIn: 'root' })
export class CWaitingQueueFacade {
  private readonly VQueueHttp = inject(CWaitingQueueHttpService);
  private readonly VToast = inject(CToastService);

  private readonly VStatusState = signal<IWaitingQueueStatus | null>(null);

  readonly VStatus = this.VStatusState.asReadonly();
  readonly VHasValidPass = computed(() => {
    const VCurrent = this.VStatusState();
    if (!VCurrent || VCurrent.status !== 'admitted') {
      return false;
    }
    return VCurrent.passExpiresAt === null || Date.parse(VCurrent.passExpiresAt) > Date.now();
  });

  /** Joins the waiting queue or admits immediately when capacity is available. */
  MJoin(): Observable<IWaitingQueueStatus> {
    return this.VQueueHttp.MJoin().pipe(tap((VStatus) => this.VStatusState.set(VStatus)));
  }

  /** Polls the current position and keeps the queue heartbeat alive. */
  MRefreshStatus(): Observable<IWaitingQueueStatus> {
    return this.VQueueHttp.MGetStatus().pipe(
      tap({
        next: (VStatus) => this.VStatusState.set(VStatus),
        error: () => this.VStatusState.set(null),
      }),
    );
  }

  /** Leaves the waiting queue or gives back the current pass so the next buyer is admitted. */
  MLeave(): Observable<void> {
    return this.VQueueHttp.MLeave().pipe(
      tap({
        next: () => {
          this.VStatusState.set(null);
          this.VToast.MInfo('You left the waiting line.');
        },
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Drops the cached pass locally, e.g. when the API rejects a reserve with `WaitingQueuePassRequired`. */
  MClear(): void {
    this.VStatusState.set(null);
  }
}
