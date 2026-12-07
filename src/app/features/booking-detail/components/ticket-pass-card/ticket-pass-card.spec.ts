import { TestBed } from '@angular/core/testing';
import { IBooking } from '../../../../core/interfaces/booking/booking';
import { CTicketPassCard } from './ticket-pass-card';

function FBuildBooking(VOverrides: Partial<IBooking> = {}): IBooking {
  return {
    id: 'booking-1',
    eventId: 'event-1',
    eventName: 'Taylor Swift: The Eras Tour',
    eventStartsAt: '2027-03-22T20:00:00Z',
    status: 'confirmed',
    totalAmount: 560,
    expiresAt: '2027-03-22T18:10:00Z',
    confirmedAt: '2027-03-22T18:02:00Z',
    createdAt: '2027-03-22T18:00:00Z',
    items: [
      {
        ticketId: 't1',
        sectionId: 'sec-1',
        sectionName: 'Lower Seats',
        seatId: 's1',
        row: 'D',
        seatNumber: 8,
        price: 280,
      },
      {
        ticketId: 't2',
        sectionId: 'sec-1',
        sectionName: 'Lower Seats',
        seatId: 's2',
        row: 'D',
        seatNumber: 9,
        price: 280,
      },
    ],
    ...VOverrides,
  };
}

describe('CTicketPassCard', () => {
  it('renders ticket count, deduplicated sections, and formatted seats', async () => {
    const VFixture = TestBed.createComponent(CTicketPassCard);
    VFixture.componentRef.setInput('booking', FBuildBooking());
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('[data-testid="ticket-pass-count"]')?.textContent?.trim()).toBe(
      '2 Tickets',
    );
    expect(VElement.querySelector('[data-testid="ticket-pass-section"]')?.textContent).toContain(
      'Lower Seats',
    );
    expect(VElement.querySelector('[data-testid="ticket-pass-seats"]')?.textContent).toContain(
      'D8, D9',
    );
  });

  it('shows General Admission when items have no seat numbers and marks cancelled passes inactive', async () => {
    const VFixture = TestBed.createComponent(CTicketPassCard);
    VFixture.componentRef.setInput(
      'booking',
      FBuildBooking({
        status: 'cancelled',
        items: [
          {
            ticketId: 't1',
            sectionId: 'sec-ga',
            sectionName: 'Floor',
            seatId: null,
            row: null,
            seatNumber: null,
            price: 180,
          },
        ],
      }),
    );
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('[data-testid="ticket-pass-count"]')?.textContent?.trim()).toBe(
      '1 Ticket',
    );
    expect(VElement.querySelector('[data-testid="ticket-pass-seats"]')?.textContent).toContain(
      'General Admission',
    );
    expect(VElement.querySelector('[data-testid="ticket-pass-status-pill"]')?.textContent?.trim()).toBe(
      'Cancelled',
    );
  });
});
