import { DatePipe } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { CBadge } from '../../../../core/components/badge/badge';
import { CButton } from '../../../../core/components/button/button';
import { IUser } from '../../../../core/interfaces/user/user';
import { FRoleDisplaysOf } from '../../models/role-display';

/** One user in the admin list: name, email, roles, when they joined, and the edit and delete actions. */
@Component({
  selector: 'app-user-row',
  imports: [CBadge, CButton, DatePipe],
  templateUrl: './user-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CUserRow {
  readonly VUser = input.required<IUser>({ alias: 'user' });
  /** The logged-in admin: marked as "You" and can't be deleted from here. */
  readonly VIsSelf = input(false, { alias: 'self', transform: booleanAttribute });
  readonly VEdit = output<void>({ alias: 'edit' });
  readonly VDelete = output<void>({ alias: 'delete' });

  protected readonly VRoles = computed(() => FRoleDisplaysOf(this.VUser().roles));
  protected readonly VInitial = computed(() => this.VUser().name.trim().charAt(0).toUpperCase());
}
