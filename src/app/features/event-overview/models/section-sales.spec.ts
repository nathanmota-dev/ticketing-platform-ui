import { IEventTickets } from '../../../core/interfaces/ticket/event-tickets';
import { FBatchChips, FSectionSales, FTicketTotals } from './section-sales';

const VTickets: IEventTickets = {
  eventId: 'e1',
  sections: [
    {
      sectionId: 's1',
      name: 'Floor',
      type: 'general_admission',
      capacity: 1000,
      ticketCount: 800,
      currentBatch: { number: 2, price: 180, quantity: 400, available: 180 },
      batches: [
        { number: 1, price: 150, quantity: 400, available: 0 },
        { number: 2, price: 180, quantity: 400, available: 180 },
      ],
    },
    {
      sectionId: 's2',
      name: 'Lower',
      type: 'seated',
      capacity: 80,
      ticketCount: 80,
      currentBatch: null,
      batches: [{ number: 1, price: 300, quantity: 80, available: 0 }],
    },
    {
      sectionId: 's3',
      name: 'Box',
      type: 'seated',
      capacity: 40,
      ticketCount: 0,
      currentBatch: null,
      batches: [],
    },
  ],
};

describe('section-sales', () => {
  it('adds up tickets, taken and available', () => {
    expect(FTicketTotals(VTickets)).toEqual({
      tickets: 880,
      taken: 700,
      available: 180,
      sections: 1,
    });
  });

  it('shows each section with its batch on sale and status', () => {
    expect(
      FSectionSales(VTickets, true).map((VSales) => [
        VSales.name,
        VSales.onSale,
        VSales.taken,
        VSales.tickets,
        VSales.status,
      ]),
    ).toEqual([
      ['Floor', { number: 2, price: 180 }, 620, 800, 'On sale'],
      ['Lower', null, 80, 80, 'Sold out'],
      ['Box', null, 0, 0, 'No tickets'],
    ]);
  });

  it('labels each batch', () => {
    expect(FBatchChips(VTickets, true).map((VChip) => VChip.label)).toEqual([
      'Floor · B1 sold out',
      'Floor · B2 on sale',
      'Lower · B1 sold out',
    ]);
  });

  it('has nothing on sale while the event is not published', () => {
    const [VFloor] = FSectionSales(VTickets, false);
    expect([VFloor.onSale, VFloor.status]).toEqual([null, 'Not on sale']);
    expect(FBatchChips(VTickets, false)[1].label).toBe('Floor · B2 not on sale');
  });
});
