import { booleanAttribute, ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { TRole } from '../../../../core/interfaces/user/role';
import { VRoleDisplays } from '../../../users/models/role-display';
import { FSortRoles } from '../../models/user-draft';

/** A checkbox per role, with what the role lets the user do. A user can have several roles. */
@Component({
  selector: 'app-role-picker',
  templateUrl: './role-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CRolePicker {
  readonly VRoles = model<TRole[]>([], { alias: 'roles' });
  readonly VDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });
  /** Shown below the list. Empty means valid. */
  readonly VError = input('', { alias: 'error' });

  protected readonly VDisplays = VRoleDisplays;

  MToggle(VRole: TRole, VChecked: boolean): void {
    this.VRoles.update((VRoles) =>
      FSortRoles(VChecked ? [...VRoles, VRole] : VRoles.filter((VCurrent) => VCurrent !== VRole)),
    );
  }
}
