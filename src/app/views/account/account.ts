import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CBadge } from '../../core/components/badge/badge';
import { CButton } from '../../core/components/button/button';
import { FLogoutPathFor } from '../../core/guards/auth-redirect';
import { CAuthFacade } from '../../core/services/auth-facade';
import { FRoleDisplaysOf } from '../../features/users/models/role-display';

/** The account of the logged-in user, whatever their role, and the way to log out. Opened by My Account in the navbar. */
@Component({
  selector: 'app-account',
  imports: [CBadge, CButton, DatePipe],
  templateUrl: './account.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CAccount {
  private readonly VAuth = inject(CAuthFacade);

  protected readonly VUser = this.VAuth.VCurrentUser;
  protected readonly VInitial = computed(
    () => this.VUser()?.name.trim().charAt(0).toUpperCase() || '?',
  );
  protected readonly VRoles = computed(() => FRoleDisplaysOf(this.VUser()?.roles ?? []));
  protected readonly VLoggingOut = signal(false);

  MLogout(): void {
    if (this.VLoggingOut()) {
      return;
    }
    this.VLoggingOut.set(true);
    this.VAuth.MLogout(FLogoutPathFor(this.VAuth.VRoles())).subscribe({
      error: () => this.VLoggingOut.set(false),
    });
  }
}
