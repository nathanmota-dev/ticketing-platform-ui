import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateUserRequest } from '../interfaces/user/create-user-request';
import { IUpdateUserRequest } from '../interfaces/user/update-user-request';
import { IUpdateUserRolesRequest } from '../interfaces/user/update-user-roles-request';
import { IUser } from '../interfaces/user/user';
import { IUserQuery } from '../interfaces/user/user-query';
import { FResolveUrl, FToHttpParams } from '../utils/http-utils';

/** HTTP calls of `/api/users`. Admin only. */
@Injectable({ providedIn: 'root' })
export class CUserHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.UserEndpoint;

  MList(VQuery?: IUserQuery): Observable<IPagedResponse<IUser>> {
    return this.VHttp.get<IPagedResponse<IUser>>(this.VEndpoint.List, {
      params: FToHttpParams(VQuery),
    });
  }

  MGet(VId: string): Observable<IUser> {
    return this.VHttp.get<IUser>(FResolveUrl(this.VEndpoint.Get, { id: VId }));
  }

  MCreate(VRequest: ICreateUserRequest): Observable<IUser> {
    return this.VHttp.post<IUser>(this.VEndpoint.Create, VRequest);
  }

  MUpdate(VId: string, VRequest: IUpdateUserRequest): Observable<IUser> {
    return this.VHttp.put<IUser>(FResolveUrl(this.VEndpoint.Update, { id: VId }), VRequest);
  }

  MUpdateRoles(VId: string, VRequest: IUpdateUserRolesRequest): Observable<IUser> {
    return this.VHttp.put<IUser>(FResolveUrl(this.VEndpoint.Roles, { id: VId }), VRequest);
  }

  MDelete(VId: string): Observable<void> {
    return this.VHttp.delete<void>(FResolveUrl(this.VEndpoint.Delete, { id: VId }));
  }
}
