import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { ILoginRequest } from '../interfaces/auth/login-request';
import { IRegisterRequest } from '../interfaces/auth/register-request';
import { IUpdateProfileRequest } from '../interfaces/auth/update-profile-request';
import { IUser } from '../interfaces/user/user';

/** HTTP calls of `/api/auth`. No state: the session lives in the httpOnly cookie, and `CAuthFacade` keeps the user. */
@Injectable({ providedIn: 'root' })
export class CAuthHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.AuthEndpoint;

  MLogin(VRequest: ILoginRequest): Observable<IUser> {
    return this.VHttp.post<IUser>(this.VEndpoint.Login, VRequest);
  }

  MRegister(VRequest: IRegisterRequest): Observable<IUser> {
    return this.VHttp.post<IUser>(this.VEndpoint.Register, VRequest);
  }

  MLogout(): Observable<void> {
    return this.VHttp.post<void>(this.VEndpoint.Logout, null);
  }

  MGetMe(): Observable<IUser> {
    return this.VHttp.get<IUser>(this.VEndpoint.Me);
  }

  MUpdateMe(VRequest: IUpdateProfileRequest): Observable<IUser> {
    return this.VHttp.put<IUser>(this.VEndpoint.Me, VRequest);
  }
}
