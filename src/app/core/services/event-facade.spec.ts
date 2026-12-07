import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { ICreateEventRequest } from '../interfaces/event/create-event-request';
import { IEvent } from '../interfaces/event/event';
import { CEventFacade } from './event-facade';
import { CToastService } from './toast-service';

const VEndpoint = VEnvironment.ApiEndpoint.EventEndpoint;
const VEventId = '6f1c2a40-0000-4000-8000-000000000020';
const VEventUrl = `${VEnvironment.UrlBack}/events/${VEventId}`;
const VUploadUrl = 'https://bucket.example.com/uploads/u1/f1.webp?signature=abc';
const VKey = 'uploads/u1/f1.webp';

const VRequestMock: ICreateEventRequest = {
  name: 'Show de Rock',
  description: null,
  category: 'music',
  venueId: '6f1c2a40-0000-4000-8000-000000000010',
  startsAt: '2027-03-01T20:00:00Z',
};

const VEventMock: IEvent = {
  id: VEventId,
  name: 'Show de Rock',
  description: null,
  category: 'music',
  startsAt: '2027-03-01T20:00:00Z',
  endsAt: null,
  status: 'draft',
  organizerId: '6f1c2a40-0000-4000-8000-000000000001',
  venue: {
    id: '6f1c2a40-0000-4000-8000-000000000010',
    name: 'Arena Norte',
    city: 'Recife',
    state: 'PE',
    country: 'Brasil',
  },
  flyerKey: null,
  flyerUrl: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

describe('CEventFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VEvents: TestBed.inject(CEventFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VSuccessToast: vi.spyOn(VToast, 'MSuccess').mockReturnValue('ok'),
      VActionErrorToast: vi.spyOn(VToast, 'MFromActionError').mockReturnValue(null),
    };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('lists public events with only the filled filters', async () => {
    const { VEvents, VHttp } = FSetup();
    const VList = firstValueFrom(
      VEvents.MList({ city: 'Recife', category: null, from: '2027-01-01T00:00:00Z', pageSize: 12 }),
    );
    const VRequest = VHttp.expectOne((VReq) => VReq.url === VEndpoint.List);
    expect(VRequest.request.params.toString()).toBe(
      'city=Recife&from=2027-01-01T00:00:00Z&pageSize=12',
    );
    VRequest.flush({ items: [], page: 1, pageSize: 12, total: 0 });
    await VList;
  });

  it("lists the organizer's events by status", async () => {
    const { VEvents, VHttp } = FSetup();
    const VList = firstValueFrom(VEvents.MListMine({ status: 'draft' }));
    const VRequest = VHttp.expectOne((VReq) => VReq.url === VEndpoint.Mine);
    expect(VRequest.request.params.get('status')).toBe('draft');
    VRequest.flush({ items: [], page: 1, pageSize: 20, total: 0 });
    await VList;
  });

  it('creates an event without a flyer in one request and shows a success toast', async () => {
    const { VEvents, VHttp, VSuccessToast } = FSetup();
    const VCreate = firstValueFrom(VEvents.MCreate(VRequestMock));
    const VRequest = VHttp.expectOne({ method: 'POST', url: VEndpoint.Create });
    expect(VRequest.request.body).toEqual(VRequestMock);
    VRequest.flush(VEventMock);
    expect(await VCreate).toEqual(VEventMock);
    expect(VSuccessToast).toHaveBeenCalledExactlyOnceWith('Event saved as draft.');
  });

  it('uploads the flyer first and creates the event with its key', async () => {
    const { VEvents, VHttp } = FSetup();
    const VFlyer = new File(['image'], 'flyer.webp', { type: 'image/webp' });
    const VCreate = firstValueFrom(VEvents.MCreate(VRequestMock, VFlyer));

    VHttp.expectOne(VEnvironment.ApiEndpoint.UploadEndpoint.Create).flush({
      uploadUrl: VUploadUrl,
      key: VKey,
      expiresAt: '2026-12-05T12:00:00Z',
    });
    VHttp.expectNone(VEndpoint.Create);
    VHttp.expectOne({ method: 'PUT', url: VUploadUrl }).flush(null);

    const VRequest = VHttp.expectOne({ method: 'POST', url: VEndpoint.Create });
    expect(VRequest.request.body).toEqual({ ...VRequestMock, flyerKey: VKey });
    VRequest.flush({ ...VEventMock, flyerKey: VKey });
    expect((await VCreate).flyerKey).toBe(VKey);
  });

  it("doesn't save the event when the flyer upload fails", async () => {
    const { VEvents, VHttp } = FSetup();
    const VFlyer = new File(['image'], 'flyer.webp', { type: 'image/webp' });
    const VUpdate = firstValueFrom(VEvents.MUpdate(VEventId, VRequestMock, VFlyer)).catch(
      (VError) => VError,
    );

    VHttp.expectOne(VEnvironment.ApiEndpoint.UploadEndpoint.Create).flush(
      { code: 'FileStorageUnavailable', message: '' },
      { status: 503, statusText: 'Service Unavailable' },
    );
    await VUpdate;
    VHttp.expectNone(VEventUrl);
  });

  it('updates an event with the flyer key it already has', async () => {
    const { VEvents, VHttp } = FSetup();
    const VBody = { ...VRequestMock, flyerKey: VKey };
    const VUpdate = firstValueFrom(VEvents.MUpdate(VEventId, VBody));
    const VRequest = VHttp.expectOne({ method: 'PUT', url: VEventUrl });
    expect(VRequest.request.body).toEqual(VBody);
    VRequest.flush(VEventMock);
    await VUpdate;
  });

  it('gets, publishes, cancels and deletes an event with mutation toasts', async () => {
    const { VEvents, VHttp, VSuccessToast } = FSetup();

    const VGet = firstValueFrom(VEvents.MGet(VEventId));
    VHttp.expectOne({ method: 'GET', url: VEventUrl }).flush(VEventMock);
    expect(await VGet).toEqual(VEventMock);
    expect(VSuccessToast).not.toHaveBeenCalled();

    const VPublish = firstValueFrom(VEvents.MPublish(VEventId));
    const VPublishRequest = VHttp.expectOne({ method: 'POST', url: `${VEventUrl}/publish` });
    expect(VPublishRequest.request.body).toBeNull();
    VPublishRequest.flush({ ...VEventMock, status: 'published' });
    expect((await VPublish).status).toBe('published');
    expect(VSuccessToast).toHaveBeenLastCalledWith('Event published.');

    const VCancel = firstValueFrom(VEvents.MCancel(VEventId));
    VHttp.expectOne({ method: 'POST', url: `${VEventUrl}/cancel` }).flush({
      ...VEventMock,
      status: 'cancelled',
    });
    expect((await VCancel).status).toBe('cancelled');
    expect(VSuccessToast).toHaveBeenLastCalledWith('Event cancelled.');

    const VDelete = firstValueFrom(VEvents.MDelete(VEventId), { defaultValue: undefined });
    VHttp.expectOne({ method: 'DELETE', url: VEventUrl }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await VDelete;
    expect(VSuccessToast).toHaveBeenLastCalledWith('Event deleted.');
  });

  it('forwards mutation errors to the toast service', async () => {
    const { VEvents, VHttp, VActionErrorToast } = FSetup();
    const VPublish = firstValueFrom(VEvents.MPublish(VEventId)).catch(() => undefined);
    VHttp.expectOne({ method: 'POST', url: `${VEventUrl}/publish` }).flush(
      { code: 'EventHasNoTickets', message: '' },
      { status: 409, statusText: 'Conflict' },
    );
    await VPublish;
    expect(VActionErrorToast).toHaveBeenCalledTimes(1);
  });
});
