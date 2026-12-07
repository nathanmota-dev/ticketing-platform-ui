import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IUser } from '../interfaces/user/user';
import { CToastService } from './toast-service';
import { CUserFacade } from './user-facade';

const VEndpoint = VEnvironment.ApiEndpoint.UserEndpoint;
const VUserId = '6f1c2a40-0000-4000-8000-000000000002';
const VUserUrl = `${VEnvironment.UrlBack}/users/${VUserId}`;

const VUserMock: IUser = {
  id: VUserId,
  name: 'João Souza',
  email: 'joao@example.com',
  roles: ['organizer'],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('CUserFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VUsers: TestBed.inject(CUserFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VSuccessToast: vi.spyOn(VToast, 'MSuccess').mockReturnValue('ok'),
      VActionErrorToast: vi.spyOn(VToast, 'MFromActionError').mockReturnValue(null),
    };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('lists users by search', async () => {
    const { VUsers, VHttp } = FSetup();
    const VList = firstValueFrom(VUsers.MList({ search: 'joao', page: 2 }));
    const VRequest = VHttp.expectOne((VReq) => VReq.url === VEndpoint.List);
    expect(VRequest.request.params.toString()).toBe('search=joao&page=2');
    VRequest.flush({ items: [VUserMock], page: 2, pageSize: 20, total: 21 });
    expect((await VList).items).toEqual([VUserMock]);
  });

  it('gets, creates and updates a user', async () => {
    const { VUsers, VHttp } = FSetup();

    const VGet = firstValueFrom(VUsers.MGet(VUserId));
    VHttp.expectOne({ method: 'GET', url: VUserUrl }).flush(VUserMock);
    expect(await VGet).toEqual(VUserMock);

    const VCreateBody = {
      name: 'João Souza',
      email: 'joao@example.com',
      password: 's3nha-forte',
      roles: VUserMock.roles,
    };
    const VCreate = firstValueFrom(VUsers.MCreate(VCreateBody));
    const VCreateRequest = VHttp.expectOne({ method: 'POST', url: VEndpoint.Create });
    expect(VCreateRequest.request.body).toEqual(VCreateBody);
    VCreateRequest.flush(VUserMock, { status: 201, statusText: 'Created' });
    await VCreate;

    const VUpdate = firstValueFrom(
      VUsers.MUpdate(VUserId, { name: 'João S.', email: VUserMock.email }),
    );
    const VUpdateRequest = VHttp.expectOne({ method: 'PUT', url: VUserUrl });
    expect(VUpdateRequest.request.body).toEqual({ name: 'João S.', email: VUserMock.email });
    VUpdateRequest.flush({ ...VUserMock, name: 'João S.' });
    expect((await VUpdate).name).toBe('João S.');
  });

  it("replaces the user's roles", async () => {
    const { VUsers, VHttp } = FSetup();
    const VUpdate = firstValueFrom(VUsers.MUpdateRoles(VUserId, { roles: ['admin', 'organizer'] }));
    const VRequest = VHttp.expectOne({ method: 'PUT', url: `${VUserUrl}/roles` });
    expect(VRequest.request.body).toEqual({ roles: ['admin', 'organizer'] });
    VRequest.flush({ ...VUserMock, roles: ['admin', 'organizer'] });
    expect((await VUpdate).roles).toEqual(['admin', 'organizer']);
  });

  it('deletes a user and shows a success toast', async () => {
    const { VUsers, VHttp, VSuccessToast } = FSetup();
    const VDelete = firstValueFrom(VUsers.MDelete(VUserId), { defaultValue: undefined });
    VHttp.expectOne({ method: 'DELETE', url: VUserUrl }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await VDelete;
    expect(VSuccessToast).toHaveBeenCalledExactlyOnceWith('User deleted.');
  });

  it('saves the fields alone when the roles stay the same', async () => {
    const { VUsers, VHttp } = FSetup();
    const VSave = firstValueFrom(
      VUsers.MUpdateWithRoles(VUserId, { name: 'João S.', email: VUserMock.email }, null),
    );
    VHttp.expectOne({ method: 'PUT', url: VUserUrl }).flush({ ...VUserMock, name: 'João S.' });
    VHttp.expectNone(`${VUserUrl}/roles`);
    expect((await VSave).name).toBe('João S.');
  });

  it('saves the fields, then the roles, and emits the user as it ends up with a single toast', async () => {
    const { VUsers, VHttp, VSuccessToast } = FSetup();
    const VSave = firstValueFrom(
      VUsers.MUpdateWithRoles(VUserId, { name: 'João S.', email: VUserMock.email }, ['admin']),
    );
    VHttp.expectOne({ method: 'PUT', url: VUserUrl }).flush({ ...VUserMock, name: 'João S.' });
    const VRolesRequest = VHttp.expectOne({ method: 'PUT', url: `${VUserUrl}/roles` });
    expect(VRolesRequest.request.body).toEqual({ roles: ['admin'] });
    VRolesRequest.flush({ ...VUserMock, name: 'João S.', roles: ['admin'] });
    expect(await VSave).toEqual({ ...VUserMock, name: 'João S.', roles: ['admin'] });
    expect(VSuccessToast).toHaveBeenCalledExactlyOnceWith('User updated.');
  });

  it("doesn't change the roles when saving the fields fails", async () => {
    const { VUsers, VHttp } = FSetup();
    const VSave = firstValueFrom(
      VUsers.MUpdateWithRoles(VUserId, { name: 'João S.', email: 'taken@example.com' }, ['admin']),
    );
    VHttp.expectOne({ method: 'PUT', url: VUserUrl }).flush(
      { code: 'EmailAlreadyInUse' },
      { status: 409, statusText: 'Conflict' },
    );
    await expect(VSave).rejects.toBeTruthy();
    VHttp.expectNone(`${VUserUrl}/roles`);
  });
});
