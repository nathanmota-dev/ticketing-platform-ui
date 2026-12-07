import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CBadge } from '../../../../core/components/badge/badge';
import { CButton } from '../../../../core/components/button/button';
import { IBookingSummary } from '../../../../core/interfaces/booking/booking-summary';
import { VBookingStatusDisplay } from '../../models/booking-status-display';

/**
 * One booking row in My Bookings. Displays strictly the fields returned by `GET /api/bookings/me`
 * (`BookingSummaryResponse`): event name, event start date/time, ticket count, status, total price,
 * hold deadline (when pending), and the primary action (`Pay Now` or `Details`).
 */
@Component({
  selector: 'app-booking-row',
  imports: [CBadge, CButton, CurrencyPipe, DatePipe],
  templateUrl: './booking-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CBookingRow {
  readonly VBooking = input.required<IBookingSummary>({ alias: 'booking' });
  readonly VOpen = output<void>({ alias: 'open' });

  protected readonly VDisplay = computed(() => VBookingStatusDisplay[this.VBooking().status]);
}
