import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { CCard } from '../../core/components/card/card';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CUserFacade } from '../../core/services/user-facade';

/**
 * The admin's first page: one card per area they manage, starting with users. A new admin area (all events,
 * organizers…) gets a card here and an item in the sidebar.
 */
@Component({
  selector: 'app-admin-overview',
  imports: [CCard, HlmSkeleton, RouterLink],
  templateUrl: './admin-overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CAdminOverview {
  private readonly VUserFacade = inject(CUserFacade);
  private readonly VAuth = inject(CAuthFacade);

  protected readonly VFirstName = computed(
    () => this.VAuth.VCurrentUser()?.name.trim().split(/\s+/)[0] ?? '',
  );

  /** Only the total matters, so one user per page is enough. */
  protected readonly VUsers = rxResource({
    stream: () => this.VUserFacade.MList({ pageSize: 1 }),
  });
  protected readonly VUsersError = computed(() =>
    this.VUsers.error() ? FResourceError(this.VUsers.error()).message : '',
  );
}
