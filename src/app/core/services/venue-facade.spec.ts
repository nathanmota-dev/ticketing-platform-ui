import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { ICreateVenueRequest } from '../interfaces/venue/create-venue-request';
import { IVenue } from '../interfaces/venue/venue';
import { IVenueSectionRequest } from '../interfaces/venue/venue-section-request';
import { CToastService } from './toast-service';
import { CVenueFacade } from './venue-facade';

const VEndpoint = VEnvironment.ApiEndpoint.VenueEndpoint;
const VVenueId = '6f1c2a40-0000-4000-8000-000000000010';
const VSectionId = '6f1c2a40-0000-4000-8000-000000000011';

const VVenueMock: IVenue = {
  id: VVenueId,
  name: 'Arena Norte',
  address: 'Rua A, 100',
  city: 'Recife',
  state: 'PE',
  country: 'Brasil',
  capacity: 3,
  createdById: '6f1c2a40-0000-4000-8000-000000000001',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  sections: [
    {
      id: VSectionId,
      name: 'Plateia',
      type: 'seated',
      capacity: 3,
      rows: [{ label: 'A', seatCount: 3 }],
    },
  ],
};

const VSectionRequest: IVenueSectionRequest = {
  name: 'Pista',
  type: 'general_admission',
  capacity: 500,
};

describe('CVenueFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VVenues: TestBed.inject(CVenueFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VSuccessToast: vi.spyOn(VToast, 'MSuccess').mockReturnValue('ok'),
      VActionErrorToast: vi.spyOn(VToast, 'MFromActionError').mockReturnValue(null),
    };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('lists venues with only the filled filters', async () => {
    const { VVenues, VHttp } = FSetup();
    const VPage = { items: [], page: 1, pageSize: 20, total: 0 };
    const VList = firstValueFrom(VVenues.MList({ search: 'arena', city: '', page: 1 }));

    const VRequest = VHttp.expectOne((VReq) => VReq.url === VEndpoint.List);
    expect(VRequest.request.method).toBe('GET');
    expect(VRequest.request.params.toString()).toBe('search=arena&page=1');
    VRequest.flush(VPage);

    expect(await VList).toEqual(VPage);
  });

  it('gets, creates, updates and deletes a venue', async () => {
    const { VVenues, VHttp } = FSetup();
    const VVenueUrl = `${VEnvironment.UrlBack}/venues/${VVenueId}`;

    const VGet = firstValueFrom(VVenues.MGet(VVenueId));
    VHttp.expectOne({ method: 'GET', url: VVenueUrl }).flush(VVenueMock);
    expect(await VGet).toEqual(VVenueMock);

    const VCreateBody: ICreateVenueRequest = {
      name: 'Arena Norte',
      address: 'Rua A, 100',
      city: 'Recife',
      state: 'PE',
      country: 'Brasil',
      sections: [{ name: 'Plateia', type: 'seated', rows: [{ label: 'A', seatCount: 3 }] }],
    };
    const VCreate = firstValueFrom(VVenues.MCreate(VCreateBody));
    const VCreateRequest = VHttp.expectOne({ method: 'POST', url: VEndpoint.Create });
    expect(VCreateRequest.request.body).toEqual(VCreateBody);
    VCreateRequest.flush(VVenueMock);
    expect(await VCreate).toEqual(VVenueMock);

    const { sections: _VSections, ...VUpdateBody } = VCreateBody;
    const VUpdate = firstValueFrom(VVenues.MUpdate(VVenueId, VUpdateBody));
    const VUpdateRequest = VHttp.expectOne({ method: 'PUT', url: VVenueUrl });
    expect(VUpdateRequest.request.body).toEqual(VUpdateBody);
    VUpdateRequest.flush(VVenueMock);
    await VUpdate;

    const VDelete = firstValueFrom(VVenues.MDelete(VVenueId), { defaultValue: undefined });
    VHttp.expectOne({ method: 'DELETE', url: VVenueUrl }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await VDelete;
  });

  it('creates, updates and deletes a section', async () => {
    const { VVenues, VHttp } = FSetup();
    const VSectionsUrl = `${VEnvironment.UrlBack}/venues/${VVenueId}/sections`;
    const VSectionUrl = `${VSectionsUrl}/${VSectionId}`;
    const VSection = { id: VSectionId, ...VSectionRequest, capacity: 500, rows: [] };

    const VCreate = firstValueFrom(VVenues.MCreateSection(VVenueId, VSectionRequest));
    const VCreateRequest = VHttp.expectOne({ method: 'POST', url: VSectionsUrl });
    expect(VCreateRequest.request.body).toEqual(VSectionRequest);
    VCreateRequest.flush(VSection);
    expect(await VCreate).toEqual(VSection);

    const VUpdate = firstValueFrom(VVenues.MUpdateSection(VVenueId, VSectionId, VSectionRequest));
    VHttp.expectOne({ method: 'PUT', url: VSectionUrl }).flush(VSection);
    await VUpdate;

    const VDelete = firstValueFrom(VVenues.MDeleteSection(VVenueId, VSectionId), {
      defaultValue: undefined,
    });
    VHttp.expectOne({ method: 'DELETE', url: VSectionUrl }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await VDelete;
  });

  it('saves an edited venue and its section changes in order, then reads it back with a single toast', async () => {
    const { VVenues, VHttp, VSuccessToast } = FSetup();
    const VVenueUrl = `${VEnvironment.UrlBack}/venues/${VVenueId}`;
    const VDetails = {
      name: 'Arena Norte',
      address: 'Rua A, 100',
      city: 'Recife',
      state: 'PE',
      country: 'Brasil',
    };
    const VSave = firstValueFrom(
      VVenues.MUpdateWithSections(VVenueId, VDetails, {
        created: [VSectionRequest],
        updated: [{ id: VSectionId, request: { ...VSectionRequest, name: 'Camarote' } }],
        removedIds: ['6f1c2a40-0000-4000-8000-000000000012'],
      }),
    );

    const VUpdateVenue = VHttp.expectOne({ method: 'PUT', url: VVenueUrl });
    VHttp.expectNone(`${VVenueUrl}/sections`);
    VUpdateVenue.flush(VVenueMock);
    VHttp.expectOne({ method: 'POST', url: `${VVenueUrl}/sections` }).flush({});
    const VUpdate = VHttp.expectOne({ method: 'PUT', url: `${VVenueUrl}/sections/${VSectionId}` });
    expect(VUpdate.request.body.name).toBe('Camarote');
    VUpdate.flush({});
    VHttp.expectOne({
      method: 'DELETE',
      url: `${VVenueUrl}/sections/6f1c2a40-0000-4000-8000-000000000012`,
    }).flush(null, { status: 204, statusText: 'No Content' });
    VHttp.expectOne({ method: 'GET', url: VVenueUrl }).flush(VVenueMock);

    expect(await VSave).toEqual(VVenueMock);
    expect(VSuccessToast).toHaveBeenCalledExactlyOnceWith('Venue updated.');
  });

  it('stops at the first failed section change and forwards the error to the toast service', async () => {
    const { VVenues, VHttp, VSuccessToast, VActionErrorToast } = FSetup();
    const VVenueUrl = `${VEnvironment.UrlBack}/venues/${VVenueId}`;
    const VSave = firstValueFrom(
      VVenues.MUpdateWithSections(VVenueId, VVenueMock, {
        created: [],
        updated: [],
        removedIds: [VSectionId, '6f1c2a40-0000-4000-8000-000000000012'],
      }),
    ).catch((VError) => VError);

    VHttp.expectOne({ method: 'PUT', url: VVenueUrl }).flush(VVenueMock);
    VHttp.expectOne({ method: 'DELETE', url: `${VVenueUrl}/sections/${VSectionId}` }).flush(
      { code: 'SectionHasTickets', message: '' },
      { status: 409, statusText: 'Conflict' },
    );
    await VSave;
    VHttp.expectNone(`${VVenueUrl}/sections/6f1c2a40-0000-4000-8000-000000000012`);
    VHttp.expectNone(VVenueUrl);
    expect(VSuccessToast).not.toHaveBeenCalled();
    expect(VActionErrorToast).toHaveBeenCalledTimes(1);
  });
});
