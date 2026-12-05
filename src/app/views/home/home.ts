import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CButton } from '../../core/components/button/button';
import { TRole } from '../../core/interfaces/user/role';
import { CAuthFacade } from '../../core/services/auth-facade';

/** How each role reads on screen: the API's `customer` is the consumer flow of the app. */
const VRoleLabels: Record<TRole, string> = {
  admin: 'admin',
  organizer: 'organizer',
  customer: 'consumer',
};

/** Temporary page to try login, logout and the guarded routes with different users. */
@Component({
  selector: 'app-home',
  imports: [CButton],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CHome {
  private readonly VAuth = inject(CAuthFacade);

  protected readonly VLoggingOut = signal(false);
  protected readonly VRoles = computed(() =>
    this.VAuth.VRoles()
      .map((VRole) => VRoleLabels[VRole] ?? VRole)
      .join(', '),
  );

  MLogout(): void {
    this.VLoggingOut.set(true);
    this.VAuth.MLogout().subscribe({ error: () => this.VLoggingOut.set(false) });
  }
}
