import { TestBed } from '@angular/core/testing';
import { IEvent } from '../../../../core/interfaces/event/event';
import { CSelectionSummary } from './selection-summary';

const VSampleEvent: IEvent = {
  id: 'e1',
  name: 'Taylor Swift: The Eras Tour',
  description: null,
  category: 'Concert',
  startsAt: '2027-03-22T20:00:00Z',
  endsAt: null,
  status: 'published',
  organizerId: 'org-1',
  venue: { id: 'v1', name: 'Royal Albert Hall', city: 'London', state: 'LDN', country: 'UK' },
  flyerKey: null,
  flyerUrl: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

describe('CSelectionSummary', () => {
  it('shows empty guidance and disables Reserve when nothing is selected', async () => {
    const VFixture = TestBed.createComponent(CSelectionSummary);
    VFixture.componentRef.setInput('event', VSampleEvent);
    VFixture.componentRef.setInput('selectedSeats', []);
    VFixture.componentRef.setInput('selectedGa', []);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.textContent).toContain('No tickets selected yet');
    const VReserve = VElement.querySelector('[data-testid="reserve-button"]') as HTMLButtonElement;
    expect(VReserve.disabled).toBe(true);
  });

  it('lists selected seats, computes total, and emits removeSeat and reserve', async () => {
    const VFixture = TestBed.createComponent(CSelectionSummary);
    const VRemoved: string[] = [];
    const VReserveSpy = vi.fn();
    VFixture.componentInstance.VRemoveSeat.subscribe((VId) => VRemoved.push(VId));
    VFixture.componentInstance.VReserve.subscribe(VReserveSpy);
    VFixture.componentRef.setInput('event', VSampleEvent);
    VFixture.componentRef.setInput('selectedSeats', [
      {
        ticketId: 't1',
        seatId: 's1',
        sectionId: 'sec-1',
        sectionName: 'Lower Seats',
        row: 'D',
        number: 8,
        price: 280,
      },
      {
        ticketId: 't2',
        seatId: 's2',
        sectionId: 'sec-1',
        sectionName: 'Lower Seats',
        row: 'D',
        number: 9,
        price: 280,
      },
    ]);
    VFixture.componentRef.setInput('selectedGa', []);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelectorAll('[data-testid="selected-seat-item"]').length).toBe(2);
    expect(VElement.textContent).toContain('Total BRL (2 items)');
    expect(VElement.querySelector('[data-testid="selection-total"]')?.textContent).toContain('560');

    const VRemoveBtn = Array.from(VElement.querySelectorAll('button')).find((VBtn) =>
      VBtn.textContent?.includes('Remove'),
    ) as HTMLButtonElement;
    VRemoveBtn.click();
    expect(VRemoved).toEqual(['t1']);

    const VReserve = VElement.querySelector('[data-testid="reserve-button"]') as HTMLButtonElement;
    VReserve.click();
    expect(VReserveSpy).toHaveBeenCalledOnce();
  });
});
