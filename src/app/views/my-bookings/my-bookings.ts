import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { CListSkeleton } from '../../core/components/list-skeleton/list-skeleton';
import { CPagination } from '../../core/components/pagination/pagination';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { TBookingStatus, VBookingStatuses } from '../../core/interfaces/booking/booking-status';
import { IBookingSummary } from '../../core/interfaces/booking/booking-summary';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CBookingRow } from '../../features/my-bookings/components/booking-row/booking-row';
import { VBookingStatusFilters } from '../../features/my-bookings/models/booking-status-display';

const VPageSize = 20;

/**
 * Step 8 of the consumer flow ("My Bookings"): paginated list of the logged-in user's bookings
 * (`GET /api/bookings/me`) with URL-synced status filters. Pending bookings resume at Checkout;
 * confirmed, cancelled, and expired bookings open Booking Details.
 */
@Component({
  selector: 'app-my-bookings',
  imports: [CBookingRow, CButton, CListSkeleton, CPagination],
  templateUrl: './my-bookings.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CMyBookings {
  private readonly VBookingFacade = inject(CBookingFacade);
  private readonly VRouter = inject(Router);
  private readonly VRoute = inject(ActivatedRoute);

  protected readonly VPageSize = VPageSize;
  protected readonly VFilters = VBookingStatusFilters;

  protected readonly VStatus = signal<TBookingStatus | null>(
    FParseStatus(this.VRoute.snapshot.queryParamMap.get('status')),
  );
  protected readonly VPage = signal(1);

  protected readonly VBookings = rxResource({
    params: () => ({ status: this.VStatus(), page: this.VPage() }),
    stream: ({ params }) =>
      this.VBookingFacade.MListMine({
        status: params.status,
        page: params.page,
        pageSize: VPageSize,
      }),
  });

  protected readonly VError = computed(() =>
    this.VBookings.error() ? FResourceError(this.VBookings.error()).message : '',
  );

  MSelectStatus(VStatus: TBookingStatus | null): void {
    this.VStatus.set(VStatus);
    this.VPage.set(1);
    void this.VRouter.navigate([], {
      relativeTo: this.VRoute,
      queryParams: { status: VStatus },
      replaceUrl: true,
    });
  }

  MOpen(VBooking: IBookingSummary): void {
    if (VBooking.status === 'pending') {
      void this.VRouter.navigate(['/bookings', VBooking.id, 'checkout']);
      return;
    }
    void this.VRouter.navigate(['/bookings', VBooking.id]);
  }

  MExploreEvents(): void {
    void this.VRouter.navigate(['/']);
  }
}

function FParseStatus(VValue: string | null): TBookingStatus | null {
  return (Object.values(VBookingStatuses) as string[]).includes(VValue ?? '')
    ? (VValue as TBookingStatus)
    : null;
}
