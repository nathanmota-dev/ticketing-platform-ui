import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IWaitingQueueStatus } from '../interfaces/waiting-queue/waiting-queue-response';
import { CToastService } from './toast-service';
import { CWaitingQueueFacade } from './waiting-queue-facade';

describe('CWaitingQueueFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VFacade: TestBed.inject(CWaitingQueueFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VInfoToast: vi.spyOn(VToast, 'MInfo').mockReturnValue('info'),
    };
  }

  it('joins the waiting queue and exposes a valid pass when admitted', async () => {
    const { VFacade, VHttp } = FSetup();
    const VAdmitted: IWaitingQueueStatus = {
      status: 'admitted',
      position: null,
      aheadOfYou: null,
      waitingCount: 0,
      passExpiresAt: new Date(Date.now() + 600_000).toISOString(),
      pollAfterSeconds: null,
    };

    const VJoin = firstValueFrom(VFacade.MJoin());
    VHttp.expectOne({
      method: 'POST',
      url: VEnvironment.ApiEndpoint.WaitingQueueEndpoint.Join,
    }).flush(VAdmitted);

    expect(await VJoin).toEqual(VAdmitted);
    expect(VFacade.VStatus()).toEqual(VAdmitted);
    expect(VFacade.VHasValidPass()).toBe(true);
    VHttp.verify();
  });

  it('treats an admitted response with null passExpiresAt (queue off / fail-open) as valid', async () => {
    const { VFacade, VHttp } = FSetup();
    const VJoin = firstValueFrom(VFacade.MJoin());
    VHttp.expectOne({
      method: 'POST',
      url: VEnvironment.ApiEndpoint.WaitingQueueEndpoint.Join,
    }).flush({
      status: 'admitted',
      position: null,
      aheadOfYou: null,
      waitingCount: 0,
      passExpiresAt: null,
      pollAfterSeconds: null,
    });

    await VJoin;
    expect(VFacade.VHasValidPass()).toBe(true);
  });

  it('reports no pass while waiting and refreshes position via GET /me', async () => {
    const { VFacade, VHttp } = FSetup();
    const VWaiting: IWaitingQueueStatus = {
      status: 'waiting',
      position: 12,
      aheadOfYou: 11,
      waitingCount: 120,
      passExpiresAt: null,
      pollAfterSeconds: 5,
    };

    const VRefresh = firstValueFrom(VFacade.MRefreshStatus());
    VHttp.expectOne({
      method: 'GET',
      url: VEnvironment.ApiEndpoint.WaitingQueueEndpoint.Me,
    }).flush(VWaiting);

    expect(await VRefresh).toEqual(VWaiting);
    expect(VFacade.VHasValidPass()).toBe(false);
    VHttp.verify();
  });

  it('clears cached state and notifies when leaving the line', async () => {
    const { VFacade, VHttp, VInfoToast } = FSetup();
    const VLeave = firstValueFrom(VFacade.MLeave());

    VHttp.expectOne({
      method: 'DELETE',
      url: VEnvironment.ApiEndpoint.WaitingQueueEndpoint.Me,
    }).flush(null, { status: 204, statusText: 'No Content' });

    await VLeave;
    expect(VFacade.VStatus()).toBeNull();
    expect(VInfoToast).toHaveBeenCalledWith('You left the waiting line.');
    VHttp.verify();
  });
});
