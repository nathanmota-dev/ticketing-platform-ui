import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, firstValueFrom, Observable, of, tap } from 'rxjs';
import { VLoginPath } from '../guards/auth-redirect';
import { ILoginRequest } from '../interfaces/auth/login-request';
import { IRegisterRequest } from '../interfaces/auth/register-request';
import { IUpdateProfileRequest } from '../interfaces/auth/update-profile-request';
import { TRole } from '../interfaces/user/role';
import { IUser } from '../interfaces/user/user';
import { CAuthHttpService } from './auth-http-service';

/**
 * Session state of the app. The httpOnly cookie is the source of truth: nothing goes to localStorage,
 * and the logged-in user is read back from `GET /api/auth/me` once per page load.
 */
@Injectable({ providedIn: 'root' })
export class CAuthFacade {
  private readonly VAuthHttp = inject(CAuthHttpService);
  private readonly VRouter = inject(Router);
  private VRestoring: Promise<void> | null = null;

  private readonly VUser = signal<IUser | null>(null);
  private readonly VChecked = signal(false);

  readonly VCurrentUser = this.VUser.asReadonly();
  readonly VSessionChecked = this.VChecked.asReadonly();
  readonly VIsAuthenticated = computed(() => this.VUser() !== null);
  readonly VRoles = computed<TRole[]>(() => this.VUser()?.roles ?? []);

  /** Asks the API who is logged in, once. Concurrent calls share the same request. A 401 means logged out. */
  MRestoreSession(): Promise<void> {
    if (this.VChecked()) {
      return Promise.resolve();
    }

    this.VRestoring ??= firstValueFrom(
      this.VAuthHttp.MGetMe().pipe(catchError(() => of(null))),
    ).then((VUser) => {
      // A login or logout that finished first already knows the session better.
      if (!this.VChecked()) {
        this.VUser.set(VUser);
        this.VChecked.set(true);
      }
      this.VRestoring = null;
    });

    return this.VRestoring;
  }

  MLogin(VRequest: ILoginRequest): Observable<IUser> {
    return this.VAuthHttp.MLogin(VRequest).pipe(tap((VUser) => this.MSetUser(VUser)));
  }

  /** Creates a customer account, or an organizer one with `role`. Doesn't log in: call `MLogin` next. */
  MRegister(VRequest: IRegisterRequest): Observable<IUser> {
    return this.VAuthHttp.MRegister(VRequest);
  }

  /** Ends the session in the API and opens `VRedirectPath`. The local session is cleared even if the request fails. */
  MLogout(VRedirectPath = VLoginPath): Observable<void> {
    return this.VAuthHttp.MLogout().pipe(
      finalize(() => {
        this.MClearSession();
        void this.VRouter.navigateByUrl(VRedirectPath);
      }),
    );
  }

  MUpdateProfile(VRequest: IUpdateProfileRequest): Observable<IUser> {
    return this.VAuthHttp.MUpdateMe(VRequest).pipe(tap((VUser) => this.MSetUser(VUser)));
  }

  /** True when the logged-in user has at least one of the roles. */
  MHasRole(...VAllowed: TRole[]): boolean {
    const VRoles = this.VRoles();
    return VAllowed.some((VRole) => VRoles.includes(VRole));
  }

  /** Forgets the user locally, for when the API says the session is gone. */
  MClearSession(): void {
    this.VUser.set(null);
    this.VChecked.set(true);
  }

  private MSetUser(VUser: IUser): void {
    this.VUser.set(VUser);
    this.VChecked.set(true);
  }
}
