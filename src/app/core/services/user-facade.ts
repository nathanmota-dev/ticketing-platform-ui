import { inject, Injectable } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { TRole } from '../interfaces/user/role';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { ICreateUserRequest } from '../interfaces/user/create-user-request';
import { IUpdateUserRequest } from '../interfaces/user/update-user-request';
import { IUpdateUserRolesRequest } from '../interfaces/user/update-user-roles-request';
import { IUser } from '../interfaces/user/user';
import { IUserQuery } from '../interfaces/user/user-query';
import { CToastService } from './toast-service';
import { CUserHttpService } from './user-http-service';

/** What the admin pages use to manage users. The logged-in user's own profile goes through `CAuthFacade`. */
@Injectable({ providedIn: 'root' })
export class CUserFacade {
  private readonly VUserHttp = inject(CUserHttpService);
  private readonly VToast = inject(CToastService);

  MList(VQuery?: IUserQuery): Observable<IPagedResponse<IUser>> {
    return this.VUserHttp.MList(VQuery);
  }

  MGet(VId: string): Observable<IUser> {
    return this.VUserHttp.MGet(VId);
  }

  MCreate(VRequest: ICreateUserRequest): Observable<IUser> {
    return this.VUserHttp.MCreate(VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('User created.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  MUpdate(VId: string, VRequest: IUpdateUserRequest): Observable<IUser> {
    return this.VUserHttp.MUpdate(VId, VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('User updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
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
    const VSave =
      VRoles === null
        ? VUpdate
        : VUpdate.pipe(switchMap(() => this.VUserHttp.MUpdateRoles(VId, { roles: VRoles })));
    return VSave.pipe(
      tap({
        next: () => this.VToast.MSuccess('User updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Replaces every role. Fails with `LastAdmin` when it would leave the platform without an admin. */
  MUpdateRoles(VId: string, VRequest: IUpdateUserRolesRequest): Observable<IUser> {
    return this.VUserHttp.MUpdateRoles(VId, VRequest).pipe(
      tap({
        next: () => this.VToast.MSuccess('User roles updated.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Fails with `LastAdmin` for the only admin. */
  MDelete(VId: string): Observable<void> {
    return this.VUserHttp.MDelete(VId).pipe(
      tap({
        next: () => this.VToast.MSuccess('User deleted.'),
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }
}
