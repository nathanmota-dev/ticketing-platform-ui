import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IBooking } from '../../../../core/interfaces/booking/booking';
import { IBookingItem } from '../../../../core/interfaces/booking/booking-item';

/**
 * Visual ticket pass card shown in the right column of the Booking Details ("Get Ticket") page.
 * Summarizes event, sections, seats/GA, date and time over the event flyer or indigo backdrop.
 */
@Component({
  selector: 'app-ticket-pass-card',
  imports: [DatePipe],
  templateUrl: './ticket-pass-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CTicketPassCard {
  readonly VBooking = input.required<IBooking>({ alias: 'booking' });
  readonly VFlyerUrl = input<string | null>(null, { alias: 'flyerUrl' });

  protected readonly VTicketCount = computed(() => this.VBooking().items.length);
  protected readonly VSectionSummary = computed(() => FFormatSections(this.VBooking().items));
  protected readonly VSeatSummary = computed(() => FFormatSeats(this.VBooking().items));
  protected readonly VIsInactive = computed(() => {
    const VStatus = this.VBooking().status;
    return VStatus === 'cancelled' || VStatus === 'expired';
  });
}

function FFormatSections(VItems: readonly IBookingItem[]): string {
  const VUnique = Array.from(new Set(VItems.map((VItem) => VItem.sectionName)));
  return VUnique.join(', ');
}

function FFormatSeats(VItems: readonly IBookingItem[]): string {
  const VSeats = VItems.filter((VItem) => VItem.row !== null && VItem.seatNumber !== null).map(
    (VItem) => `${VItem.row}${VItem.seatNumber}`,
  );
  const VGaCount = VItems.length - VSeats.length;

  if (VSeats.length > 0 && VGaCount > 0) {
    return `${VSeats.join(', ')} + ${VGaCount} GA`;
  }
  if (VSeats.length > 0) {
    return VSeats.join(', ');
  }
  return 'General Admission';
}
