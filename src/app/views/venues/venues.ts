import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { switchMap, timer } from 'rxjs';
import { CButton } from '../../core/components/button/button';
import { CInput } from '../../core/components/input/input';
import { CPagination } from '../../core/components/pagination/pagination';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { IVenueSummary } from '../../core/interfaces/venue/venue-summary';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CAddVenueCard } from '../../features/venues/components/add-venue-card/add-venue-card';
import { CVenueCard } from '../../features/venues/components/venue-card/venue-card';
import { CVenuesGridSkeleton } from '../../features/venues/components/venues-grid-skeleton/venues-grid-skeleton';

const VPageSize = 20;
/** Waits for the user to stop typing before searching. */
const VSearchDelayMs = 300;

/** Every venue, searchable by name and city. Organizers edit only the venues they created; admins, any. */
@Component({
  selector: 'app-venues',
  imports: [CAddVenueCard, CButton, CInput, CPagination, CVenueCard, CVenuesGridSkeleton],
  templateUrl: './venues.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CVenues {
  private readonly VVenueFacade = inject(CVenueFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);

  protected readonly VPageSize = VPageSize;

  protected readonly VSearch = signal('');
  protected readonly VCity = signal('');
  protected readonly VPage = signal(1);

  protected readonly VVenues = rxResource({
    params: () => ({
      search: this.VSearch().trim(),
      city: this.VCity().trim(),
      page: this.VPage(),
    }),
    stream: ({ params }) =>
      timer(params.search || params.city ? VSearchDelayMs : 0).pipe(
        switchMap(() => this.VVenueFacade.MList({ ...params, pageSize: VPageSize })),
      ),
  });
  protected readonly VError = computed(() =>
    this.VVenues.error() ? FResourceError(this.VVenues.error()).message : '',
  );
  protected readonly VFiltered = computed(() => !!this.VSearch().trim() || !!this.VCity().trim());

  MSetSearch(VValue: string): void {
    this.VSearch.set(VValue);
    this.VPage.set(1);
  }

  MSetCity(VValue: string): void {
    this.VCity.set(VValue);
    this.VPage.set(1);
  }

  MCanEdit(VVenue: IVenueSummary): boolean {
    return this.VAuth.MHasRole('admin') || VVenue.createdById === this.VAuth.VCurrentUser()?.id;
  }

  MNewVenue(): void {
    void this.VRouter.navigate(['/organizer/venues/new']);
  }

  MOpen(VId: string): void {
    void this.VRouter.navigate(['/organizer/venues', VId, 'edit']);
  }
}
