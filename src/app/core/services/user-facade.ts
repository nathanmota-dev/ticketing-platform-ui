import { inject, Injectable } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import { TRole } from '../interfaces/user/role';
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

  /**
   * Saves an edited user: name, email and password, then the roles when `VRoles` isn't `null`, and emits the user
   * as it ends up. Stops at the first failure; the fields stay saved if only the roles fail.
   */
  MUpdateWithRoles(
    VId: string,
    VRequest: IUpdateUserRequest,
    VRoles: TRole[] | null,
  ): Observable<IUser> {
    const VUpdate = this.VUserHttp.MUpdate(VId, VRequest);
    return VRoles === null
      ? VUpdate
      : VUpdate.pipe(switchMap(() => this.VUserHttp.MUpdateRoles(VId, { roles: VRoles })));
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
