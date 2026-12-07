import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IEvent } from '../../core/interfaces/event/event';
import { IWaitingQueueStatus } from '../../core/interfaces/waiting-queue/waiting-queue-response';
import { CEventFacade } from '../../core/services/event-facade';
import { CToastService } from '../../core/services/toast-service';
import { CWaitingQueueFacade } from '../../core/services/waiting-queue-facade';
import { CWaitingQueue } from './waiting-queue';

const VSampleEvent: IEvent = {
  id: 'event-1',
  name: 'Taylor Swift: The Eras Tour',
  description: null,
  category: 'Concert',
  startsAt: '2027-03-22T20:00:00Z',
  endsAt: null,
  status: 'published',
  organizerId: 'org-1',
  venue: { id: 'v1', name: 'Royal Albert Hall', city: 'London', state: 'LDN', country: 'UK' },
  flyerKey: null,
  flyerUrl: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

const VWaitingStatus: IWaitingQueueStatus = {
  status: 'waiting',
  position: 127,
  aheadOfYou: 126,
  waitingCount: 2340,
  passExpiresAt: null,
  pollAfterSeconds: 5,
};

const VAdmittedStatus: IWaitingQueueStatus = {
  status: 'admitted',
  position: null,
  aheadOfYou: null,
  waitingCount: 0,
  passExpiresAt: '2027-03-22T20:15:00Z',
  pollAfterSeconds: null,
};

describe('CWaitingQueue', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function FSetup(
    VOptions: {
      cachedStatus?: IWaitingQueueStatus | null;
      joinStatus?: IWaitingQueueStatus;
      refreshSequence?: Array<IWaitingQueueStatus | Error | { status: number; code: string; message: string }>;
      section?: string;
    } = {},
  ) {
    const VParamMap = convertToParamMap({ id: 'event-1' });
    const VQueryMap = convertToParamMap(VOptions.section ? { section: VOptions.section } : {});
    const VCached = signal<IWaitingQueueStatus | null>(VOptions.cachedStatus ?? null);
    let VRefreshIndex = 0;

    const VJoinSpy = vi.fn(() => of(VOptions.joinStatus ?? VWaitingStatus));
    const VRefreshSpy = vi.fn(() => {
      const VNext = VOptions.refreshSequence?.[VRefreshIndex++] ?? VWaitingStatus;
      if ('status' in VNext && typeof VNext.status === 'number') {
        return throwError(() => VNext);
      }
      return of(VNext as IWaitingQueueStatus);
    });
    const VLeaveSpy = vi.fn(() => of(undefined));

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(VParamMap),
            queryParamMap: of(VQueryMap),
            snapshot: { paramMap: VParamMap, queryParamMap: VQueryMap },
          },
        },
        {
          provide: CEventFacade,
          useValue: { MGet: () => of(VSampleEvent) },
        },
        {
          provide: CWaitingQueueFacade,
          useValue: {
            VStatus: VCached.asReadonly(),
            VHasValidPass: () => VCached()?.status === 'admitted',
            MJoin: VJoinSpy,
            MRefreshStatus: VRefreshSpy,
            MLeave: VLeaveSpy,
          },
        },
        {
          provide: CToastService,
          useValue: { MInfo: vi.fn() },
        },
      ],
    });

    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CWaitingQueue);
    VFixture.detectChanges();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VNavigate, VJoinSpy, VRefreshSpy, VLeaveSpy };
  }

  it('displays position and counts from cached waiting status without re-calling MJoin', async () => {
    const { VElement, VJoinSpy } = await FSetup({
      cachedStatus: VWaitingStatus,
      section: 'sec-1',
    });

    expect(VJoinSpy).not.toHaveBeenCalled();
    expect(VElement.querySelector('[data-testid="queue-position"]')?.textContent?.trim()).toBe('127');
    expect(VElement.querySelector('[data-testid="queue-counts"]')?.textContent).toContain(
      '126 people ahead of you · 2,340 waiting',
    );
  });

  it('forwards straight to seats with replaceUrl when MJoin admits immediately', async () => {
    const { VNavigate } = await FSetup({
      joinStatus: VAdmittedStatus,
      section: 'sec-2',
    });

    expect(VNavigate).toHaveBeenCalledWith(['/events', 'event-1', 'seats'], {
      queryParams: { section: 'sec-2' },
      replaceUrl: true,
    });
  });

  it('polls until admitted and then redirects to seats', async () => {
    vi.useFakeTimers();
    const { VNavigate, VRefreshSpy } = await FSetup({
      cachedStatus: { ...VWaitingStatus, pollAfterSeconds: 2 },
      refreshSequence: [VAdmittedStatus],
      section: 'sec-lower',
    });

    vi.advanceTimersByTime(2000);

    expect(VRefreshSpy).toHaveBeenCalledOnce();
    expect(VNavigate).toHaveBeenCalledWith(['/events', 'event-1', 'seats'], {
      queryParams: { section: 'sec-lower' },
      replaceUrl: true,
    });
  });

  it('rejoins automatically when polling returns 404 NotInWaitingQueue', async () => {
    vi.useFakeTimers();
    const { VJoinSpy } = await FSetup({
      cachedStatus: { ...VWaitingStatus, pollAfterSeconds: 1 },
      refreshSequence: [{ status: 404, code: 'NotInWaitingQueue', message: 'Not in queue.' }],
      joinStatus: { ...VWaitingStatus, position: 80, aheadOfYou: 79 },
    });

    vi.advanceTimersByTime(1000);

    expect(VJoinSpy).toHaveBeenCalledOnce();
  });

  it('calls MLeave and navigates back to event detail when clicking Leave the line', async () => {
    const { VElement, VLeaveSpy, VNavigate } = await FSetup({ cachedStatus: VWaitingStatus });
    const VButton = Array.from(VElement.querySelectorAll('button')).find((VBtn) =>
      VBtn.textContent?.includes('Leave the line'),
    ) as HTMLButtonElement;

    VButton.click();

    expect(VLeaveSpy).toHaveBeenCalledOnce();
    expect(VNavigate).toHaveBeenCalledWith(['/events', 'event-1']);
  });
});
