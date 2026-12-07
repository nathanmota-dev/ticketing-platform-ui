import { TWaitingQueueStatus } from './waiting-queue-status';

/**
 * Answer of `POST /api/waiting-queue` and `GET /api/waiting-queue/me` (`WaitingQueueStatusResponse`).
 * When admitted while the queue feature is off or Redis is unavailable, `passExpiresAt` is `null`.
 */
export interface IWaitingQueueStatus {
  status: TWaitingQueueStatus;
  /** 1-based place in line while waiting (1 is next); `null` when admitted. */
  position: number | null;
  /** How many people are ahead while waiting; `null` when admitted. */
  aheadOfYou: number | null;
  /** Total number of people waiting in line. */
  waitingCount: number;
  /** UTC ISO timestamp until the pass lets the caller reserve, or `null`. */
  passExpiresAt: string | null;
  /** Seconds between `GET /api/waiting-queue/me` polls while waiting; `null` when admitted. */
  pollAfterSeconds: number | null;
}
