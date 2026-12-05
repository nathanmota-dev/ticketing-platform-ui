import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateUserRequest } from '../interfaces/user/create-user-request';
import { IUpdateUserRequest } from '../interfaces/user/update-user-request';
import { IUpdateUserRolesRequest } from '../interfaces/user/update-user-roles-request';
import { IUser } from '../interfaces/user/user';
import { IUserQuery } from '../interfaces/user/user-query';
import { CUserHttpService } from './user-http-service';

/** What the admin pages use to manage users. The logged-in user's own profile goes through `CAuthFacade`. */
@Injectable({ providedIn: 'root' })
export class CUserFacade {
  private readonly VUserHttp = inject(CUserHttpService);

  MList(VQuery?: IUserQuery): Observable<IPagedResponse<IUser>> {
    return this.VUserHttp.MList(VQuery);
  }

  MGet(VId: string): Observable<IUser> {
    return this.VUserHttp.MGet(VId);
  }

  MCreate(VRequest: ICreateUserRequest): Observable<IUser> {
    return this.VUserHttp.MCreate(VRequest);
  }

  MUpdate(VId: string, VRequest: IUpdateUserRequest): Observable<IUser> {
    return this.VUserHttp.MUpdate(VId, VRequest);
  }

  /** Replaces every role. Fails with `LastAdmin` when it would leave the platform without an admin. */
  MUpdateRoles(VId: string, VRequest: IUpdateUserRolesRequest): Observable<IUser> {
    return this.VUserHttp.MUpdateRoles(VId, VRequest);
  }

  /** Fails with `LastAdmin` for the only admin. */
  MDelete(VId: string): Observable<void> {
    return this.VUserHttp.MDelete(VId);
  }
}
