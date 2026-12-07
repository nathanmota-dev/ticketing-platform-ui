import { IEventTickets } from '../../../core/interfaces/ticket/event-tickets';
import { FBuildDirectionsUrl, FToSectionOffers } from './section-offer';

describe('section-offer', () => {
  it('maps available, low-stock and sold-out sections and skips sections without tickets', () => {
    const VTickets: IEventTickets = {
      eventId: 'event-1',
      sections: [
        {
          sectionId: 'sec-floor',
          name: 'Floor',
          type: 'general_admission',
          capacity: 2000,
          ticketCount: 2000,
          currentBatch: { number: 2, price: 180, quantity: 1500, available: 1240 },
          batches: [
            { number: 1, price: 150, quantity: 500, available: 0 },
            { number: 2, price: 180, quantity: 1500, available: 1240 },
          ],
        },
        {
          sectionId: 'sec-upper',
          name: 'Upper Seats',
          type: 'seated',
          capacity: 200,
          ticketCount: 200,
          currentBatch: { number: 1, price: 220, quantity: 200, available: 48 },
          batches: [{ number: 1, price: 220, quantity: 200, available: 48 }],
        },
        {
          sectionId: 'sec-vip',
          name: 'VIP Box',
          type: 'seated',
          capacity: 40,
          ticketCount: 40,
          currentBatch: null,
          batches: [{ number: 1, price: 600, quantity: 40, available: 0 }],
        },
        {
          sectionId: 'sec-unused',
          name: 'Balcony',
          type: 'seated',
          capacity: 100,
          ticketCount: 0,
          currentBatch: null,
          batches: [],
        },
      ],
    };

    const VOffers = FToSectionOffers(VTickets, true);
    expect(VOffers.length).toBe(3);

    expect(VOffers[0]).toMatchObject({
      name: 'Floor',
      batchCode: '02',
      stubTypeLabel: 'STANDING',
      typeSubtitle: 'General admission',
      batchHint: '1st batch sold out',
      availabilityLabel: '1,240 tickets available',
      lowStock: false,
      price: 180,
      actionLabel: 'Select Quantity',
      disabled: false,
    });

    expect(VOffers[1]).toMatchObject({
      name: 'Upper Seats',
      batchCode: '01',
      stubTypeLabel: 'SEATED',
      typeSubtitle: 'Numbered seats',
      availabilityLabel: '48 tickets left!',
      lowStock: true,
      price: 220,
      actionLabel: 'Choose Seats',
      disabled: false,
    });

    expect(VOffers[2]).toMatchObject({
      name: 'VIP Box',
      batchCode: '—',
      batchHint: 'All batches sold out',
      availabilityLabel: 'Sold out',
      price: null,
      actionLabel: 'Sold Out',
      soldOut: true,
      disabled: true,
    });
  });

  it('disables available sections with Sales Closed when the event cannot be bought', () => {
    const VOffers = FToSectionOffers(
      {
        eventId: 'event-1',
        sections: [
          {
            sectionId: 'sec-1',
            name: 'Floor',
            type: 'general_admission',
            capacity: 100,
            ticketCount: 100,
            currentBatch: { number: 1, price: 100, quantity: 100, available: 80 },
            batches: [{ number: 1, price: 100, quantity: 100, available: 80 }],
          },
        ],
      },
      false,
    );

    expect(VOffers[0].disabled).toBe(true);
    expect(VOffers[0].actionLabel).toBe('Sales Closed');
  });

  it('builds a Google Maps directions link with address when present', () => {
    const VUrl = FBuildDirectionsUrl(
      'Royal Albert Hall',
      'Kensington Gore',
      'London',
      'LDN',
      'UK',
    );
    expect(VUrl).toBe(
      'https://www.google.com/maps/search/?api=1&query=Royal%20Albert%20Hall%2C%20Kensington%20Gore%2C%20London%2C%20LDN%2C%20UK',
    );
  });
});
