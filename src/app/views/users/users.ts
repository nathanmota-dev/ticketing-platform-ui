import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, timer } from 'rxjs';
import { CButton } from '../../core/components/button/button';
import { CInput } from '../../core/components/input/input';
import { CListSkeleton } from '../../core/components/list-skeleton/list-skeleton';
import { CPagination } from '../../core/components/pagination/pagination';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CUserFacade } from '../../core/services/user-facade';
import { CUserRow } from '../../features/users/components/user-row/user-row';
import { CConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';

const VPageSize = 20;
/** Waits for the admin to stop typing before searching. */
const VSearchDelayMs = 300;

/**
 * Every user of the platform, searchable by name or email, for the admin to create, edit and delete.
 * The search and the page live in the URL (`?search=maria&page=2`), so a reload or a shared link keeps them.
 */
@Component({
  selector: 'app-users',
  imports: [CButton, CConfirmDialog, CInput, CListSkeleton, CPagination, CUserRow],
  templateUrl: './users.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CUsers {
  private readonly VUserFacade = inject(CUserFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);
  private readonly VRoute = inject(ActivatedRoute);

  protected readonly VPageSize = VPageSize;

  protected readonly VSearch = signal(this.VRoute.snapshot.queryParamMap.get('search') ?? '');
  protected readonly VPage = signal(FParsePage(this.VRoute.snapshot.queryParamMap.get('page')));

  protected readonly VUsers = rxResource({
    params: () => ({ search: this.VSearch().trim(), page: this.VPage() }),
    stream: ({ params }) =>
      timer(params.search ? VSearchDelayMs : 0).pipe(
        switchMap(() => this.VUserFacade.MList({ ...params, pageSize: VPageSize })),
      ),
  });
  protected readonly VError = computed(() =>
    this.VUsers.error() ? FResourceError(this.VUsers.error()).message : '',
  );
  protected readonly VCurrentUserId = computed(() => this.VAuth.VCurrentUser()?.id ?? null);

  /** The user the confirm dialog asks to delete, or `null` while it is closed. */
  protected readonly VToDelete = signal<IUser | null>(null);
  protected readonly VDeleting = signal(false);
  protected readonly VDeleteError = signal('');
  /** Names repeat, so the dialog also says which account it is. */
  protected readonly VDeleteMessage = computed(
    () =>
      `${this.VToDelete()?.email ?? ''} loses access right away and can't log in again. ` +
      'The email becomes free for a new account.',
  );

  MSetSearch(VValue: string): void {
    this.VSearch.set(VValue);
    this.VPage.set(1);
    this.MSyncUrl();
  }

  MClearSearch(): void {
    this.MSetSearch('');
  }

  MSetPage(VPage: number): void {
    this.VPage.set(VPage);
    this.MSyncUrl();
  }

  /** The form goes back to this list as it is now: same search and page. */
  MNewUser(): void {
    void this.VRouter.navigate(['/admin/users/new'], { state: { listUrl: this.VRouter.url } });
  }

  MEdit(VUser: IUser): void {
    void this.VRouter.navigate(['/admin/users', VUser.id, 'edit'], {
      state: { listUrl: this.VRouter.url },
    });
  }

  MAskDelete(VUser: IUser): void {
    this.VDeleteError.set('');
    this.VToDelete.set(VUser);
  }

  MCancelDelete(): void {
    this.VToDelete.set(null);
  }

  MConfirmDelete(): void {
    const VUser = this.VToDelete();
    if (!VUser || this.VDeleting()) {
      return;
    }

    this.VDeleting.set(true);
    this.VDeleteError.set('');
    this.VUserFacade.MDelete(VUser.id).subscribe({
      next: () => {
        this.VDeleting.set(false);
        this.VToDelete.set(null);
        // The last user of a page that isn't the first: show the page before it, which still has users.
        if (this.VUsers.value()?.items.length === 1 && this.VPage() > 1) {
          this.MSetPage(this.VPage() - 1);
        } else {
          this.VUsers.reload();
        }
      },
      error: (VError: IAppError) => {
        this.VDeleting.set(false);
        this.VDeleteError.set(VError.message);
      },
    });
  }

  private MSyncUrl(): void {
    void this.VRouter.navigate([], {
      relativeTo: this.VRoute,
      queryParams: { search: this.VSearch() || null, page: this.VPage() > 1 ? this.VPage() : null },
      replaceUrl: true,
    });
  }
}

/** The page in the URL, or 1 when it is missing or not a whole number from 1. */
function FParsePage(VValue: string | null): number {
  const VPage = Number(VValue);
  return Number.isInteger(VPage) && VPage >= 1 ? VPage : 1;
}
