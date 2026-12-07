import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ISeatTicket } from '../../../../core/interfaces/ticket/seat-ticket';
import { ISectionSeats } from '../../../../core/interfaces/ticket/section-seats';
import { FGroupSeatsByRow } from '../../models/seat-map';

export type TLiveStreamStatus = 'live' | 'reconnecting' | 'offline';

const VMinZoom = 0.75;
const VMaxZoom = 1.5;
const VZoomStep = 0.15;
const VBaseFontSizePx = 16;

/**
 * Interactive seated-section map: stage header, Live SSE indicator, zoomable row/seat grid,
 * and status legend (`Available`, `Taken`, `Selected`, and `Not on sale` when present).
 */
@Component({
  selector: 'app-seat-map',
  imports: [CurrencyPipe],
  templateUrl: './seat-map.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSeatMap {
  readonly VSectionSeats = input.required<ISectionSeats>({ alias: 'sectionSeats' });
  readonly VSelectedTicketIds = input.required<ReadonlySet<string>>({ alias: 'selectedTicketIds' });
  readonly VLiveStatus = input<TLiveStreamStatus>('live', { alias: 'liveStatus' });
  readonly VLimitReached = input(false, { alias: 'limitReached' });
  readonly VToggleSeat = output<ISeatTicket>({ alias: 'toggleSeat' });

  protected readonly VZoom = signal(1);

  protected readonly VRows = computed(() => FGroupSeatsByRow(this.VSectionSeats().seats));
  protected readonly VHasNotOnSale = computed(() =>
    this.VSectionSeats().seats.some((VSeat) => VSeat.status === 'not_on_sale'),
  );
  protected readonly VZoomPercent = computed(() => Math.round(this.VZoom() * 100));
  protected readonly VGridFontSizePx = computed(() =>
    Number((VBaseFontSizePx * this.VZoom()).toFixed(2)),
  );
  protected readonly VCanZoomOut = computed(() => this.VZoom() > VMinZoom + 0.001);
  protected readonly VCanZoomIn = computed(() => this.VZoom() < VMaxZoom - 0.001);

  MZoomIn(): void {
    this.VZoom.update((VCurrent) => Math.min(VMaxZoom, Number((VCurrent + VZoomStep).toFixed(2))));
  }

  MZoomOut(): void {
    this.VZoom.update((VCurrent) => Math.max(VMinZoom, Number((VCurrent - VZoomStep).toFixed(2))));
  }

  MResetZoom(): void {
    this.VZoom.set(1);
  }

  MIsSelected(VSeat: ISeatTicket): boolean {
    return VSeat.ticketId !== null && this.VSelectedTicketIds().has(VSeat.ticketId);
  }

  MIsDisabled(VSeat: ISeatTicket): boolean {
    if (this.MIsSelected(VSeat)) {
      return false;
    }
    if (VSeat.status !== 'available' || VSeat.ticketId === null) {
      return true;
    }
    return this.VLimitReached();
  }

  MOnSeatClick(VSeat: ISeatTicket): void {
    if (this.MIsDisabled(VSeat)) {
      return;
    }
    this.VToggleSeat.emit(VSeat);
  }

  MSeatAriaLabel(VSeat: ISeatTicket): string {
    const VBase = `Row ${VSeat.row}, Seat ${VSeat.number}`;
    if (this.MIsSelected(VSeat)) {
      return `${VBase}, Selected`;
    }
    if (VSeat.status === 'available') {
      const VPrice = VSeat.price !== null ? `, R$ ${VSeat.price.toFixed(2)}` : '';
      return `${VBase}, Available${VPrice}`;
    }
    if (VSeat.status === 'taken') {
      return `${VBase}, Taken`;
    }
    return `${VBase}, Not on sale`;
  }
}
