import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, convertToParamMap, provideRouter, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { IWaitingQueueStatus } from '../interfaces/waiting-queue/waiting-queue-response';
import { CWaitingQueueFacade } from '../services/waiting-queue-facade';
import { FWaitingQueueGuard } from './waiting-queue-guard';

describe('FWaitingQueueGuard', () => {
  function FSnapshot(VEventId: string, VSection?: string): ActivatedRouteSnapshot {
    return {
      paramMap: convertToParamMap({ id: VEventId }),
      queryParamMap: convertToParamMap(VSection ? { section: VSection } : {}),
    } as ActivatedRouteSnapshot;
  }

  async function FRun(VOptions: {
    hasPass?: boolean;
    joinResult?: Observable<IWaitingQueueStatus>;
    section?: string;
  }) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VQueue = TestBed.inject(CWaitingQueueFacade);
    vi.spyOn(VQueue, 'VHasValidPass').mockReturnValue(VOptions.hasPass ?? false);
    const VJoinSpy = vi
      .spyOn(VQueue, 'MJoin')
      .mockReturnValue(
        VOptions.joinResult ??
          of({
            status: 'admitted',
            position: null,
            aheadOfYou: null,
            waitingCount: 0,
            passExpiresAt: null,
            pollAfterSeconds: null,
          }),
      );

    const VResult = TestBed.runInInjectionContext(() =>
      FWaitingQueueGuard(FSnapshot('evt-1', VOptions.section), {} as never),
    );
    const VResolved =
      VResult instanceof Observable ? await firstValueFrom(VResult) : await VResult;
    return { VResolved, VJoinSpy };
  }

  it('allows immediate entry without calling MJoin when a valid pass is already cached', async () => {
    const { VResolved, VJoinSpy } = await FRun({ hasPass: true });
    expect(VResolved).toBe(true);
    expect(VJoinSpy).not.toHaveBeenCalled();
  });

  it('skips the waiting-line page when POST /waiting-queue admits immediately', async () => {
    const { VResolved, VJoinSpy } = await FRun({ hasPass: false });
    expect(VResolved).toBe(true);
    expect(VJoinSpy).toHaveBeenCalledOnce();
  });

  it('redirects to the waiting-line page preserving section when the API returns waiting', async () => {
    const { VResolved } = await FRun({
      section: 'sec-9',
      joinResult: of({
        status: 'waiting',
        position: 5,
        aheadOfYou: 4,
        waitingCount: 40,
        passExpiresAt: null,
        pollAfterSeconds: 5,
      }),
    });
    expect((VResolved as UrlTree).toString()).toBe('/events/evt-1/queue?section=sec-9');
  });

  it('falls back to the event detail page when joining the queue fails', async () => {
    const { VResolved } = await FRun({
      joinResult: throwError(() => ({ status: 429, code: 'TooManyRequests', message: 'Slow down' })),
    });
    expect((VResolved as UrlTree).toString()).toBe('/events/evt-1');
  });
});
