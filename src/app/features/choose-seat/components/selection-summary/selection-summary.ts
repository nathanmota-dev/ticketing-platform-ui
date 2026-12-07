import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CButton } from '../../../../core/components/button/button';
import { IEvent } from '../../../../core/interfaces/event/event';
import {
  ISelectedGeneralAdmission,
  ISelectedSeat,
  VMaxBookingTickets,
} from '../../models/seat-map';

/**
 * Bottom summary of the Choose Seat page: selected seats and general admission quantities,
 * subtotal/total in BRL, and the primary "Reserve Seats" CTA.
 */
@Component({
  selector: 'app-selection-summary',
  imports: [CButton, CurrencyPipe, DatePipe],
  templateUrl: './selection-summary.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSelectionSummary {
  readonly VEvent = input.required<IEvent>({ alias: 'event' });
  readonly VSelectedSeats = input.required<readonly ISelectedSeat[]>({ alias: 'selectedSeats' });
  readonly VSelectedGa = input.required<readonly ISelectedGeneralAdmission[]>({
    alias: 'selectedGa',
  });
  readonly VReserving = input(false, { alias: 'reserving' });
  readonly VRemoveSeat = output<string>({ alias: 'removeSeat' });
  readonly VRemoveGa = output<string>({ alias: 'removeGa' });
  readonly VReserve = output<void>({ alias: 'reserve' });

  protected readonly VMaxTickets = VMaxBookingTickets;

  protected readonly VTotalCount = computed(
    () =>
      this.VSelectedSeats().length +
      this.VSelectedGa().reduce((VSum, VItem) => VSum + VItem.quantity, 0),
  );
  protected readonly VTotalAmount = computed(
    () =>
      this.VSelectedSeats().reduce((VSum, VSeat) => VSum + VSeat.price, 0) +
      this.VSelectedGa().reduce((VSum, VItem) => VSum + VItem.quantity * VItem.unitPrice, 0),
  );
  protected readonly VActionLabel = computed(() => {
    const VHasSeats = this.VSelectedSeats().length > 0;
    const VHasGa = this.VSelectedGa().length > 0;
    if (VHasSeats && !VHasGa) {
      return this.VSelectedSeats().length === 1 ? 'Reserve Seat' : 'Reserve Seats';
    }
    return this.VTotalCount() === 1 ? 'Reserve Ticket' : 'Reserve Tickets';
  });
}
