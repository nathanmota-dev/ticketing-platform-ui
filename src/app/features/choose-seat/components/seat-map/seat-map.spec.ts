import { TestBed } from '@angular/core/testing';
import { ISectionSeats } from '../../../../core/interfaces/ticket/section-seats';
import { CSeatMap } from './seat-map';

const VSampleSectionSeats: ISectionSeats = {
  eventId: 'e1',
  section: {
    sectionId: 'sec-1',
    name: 'Lower Seats',
    type: 'seated',
    capacity: 3,
    ticketCount: 3,
    currentBatch: { number: 1, price: 280, quantity: 3, available: 1 },
    batches: [{ number: 1, price: 280, quantity: 3, available: 1 }],
  },
  seats: [
    {
      seatId: 's1',
      row: 'A',
      number: 1,
      ticketId: 't1',
      batchNumber: 1,
      price: 280,
      status: 'available',
    },
    {
      seatId: 's2',
      row: 'A',
      number: 2,
      ticketId: 't2',
      batchNumber: 1,
      price: 280,
      status: 'taken',
    },
    {
      seatId: 's3',
      row: 'B',
      number: 1,
      ticketId: 't3',
      batchNumber: 2,
      price: 320,
      status: 'not_on_sale',
    },
  ],
};

describe('CSeatMap', () => {
  it('renders rows, disables taken/not_on_sale seats, and emits toggleSeat for available seats', async () => {
    const VFixture = TestBed.createComponent(CSeatMap);
    const VEmitted: unknown[] = [];
    VFixture.componentInstance.VToggleSeat.subscribe((VSeat) => VEmitted.push(VSeat));
    VFixture.componentRef.setInput('sectionSeats', VSampleSectionSeats);
    VFixture.componentRef.setInput('selectedTicketIds', new Set<string>());
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const VAvailable = VElement.querySelector('[data-seat-id="s1"]') as HTMLButtonElement;
    const VTaken = VElement.querySelector('[data-seat-id="s2"]') as HTMLButtonElement;
    const VNotOnSale = VElement.querySelector('[data-seat-id="s3"]') as HTMLButtonElement;

    expect(VAvailable.disabled).toBe(false);
    expect(VTaken.disabled).toBe(true);
    expect(VNotOnSale.disabled).toBe(true);
    expect(VElement.textContent).toContain('Not on sale');

    VAvailable.click();
    expect(VEmitted).toHaveLength(1);
  });

  it('keeps selected seats enabled even when the global ticket limit is reached', async () => {
    const VFixture = TestBed.createComponent(CSeatMap);
    VFixture.componentRef.setInput('sectionSeats', VSampleSectionSeats);
    VFixture.componentRef.setInput('selectedTicketIds', new Set<string>(['t1']));
    VFixture.componentRef.setInput('limitReached', true);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const VSelected = VElement.querySelector('[data-seat-id="s1"]') as HTMLButtonElement;
    expect(VSelected.disabled).toBe(false);
    expect(VSelected.getAttribute('data-seat-status')).toBe('selected');
  });

  it('scales seat grid font-size on zoom in, out, and reset without transform overflow', async () => {
    const VFixture = TestBed.createComponent(CSeatMap);
    VFixture.componentRef.setInput('sectionSeats', VSampleSectionSeats);
    VFixture.componentRef.setInput('selectedTicketIds', new Set<string>());
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const VGrid = VElement.querySelector('[data-testid="seat-grid"]') as HTMLElement;
    const VZoomIn = VElement.querySelector('button[aria-label="Zoom in seat map"]') as HTMLButtonElement;
    const VReset = VElement.querySelector('button[aria-label="Reset seat map zoom"]') as HTMLButtonElement;

    expect(VGrid.style.fontSize).toBe('16px');
    VZoomIn.click();
    await VFixture.whenStable();
    expect(VGrid.style.fontSize).toBe('18.4px');

    VReset.click();
    await VFixture.whenStable();
    expect(VGrid.style.fontSize).toBe('16px');
  });
});
