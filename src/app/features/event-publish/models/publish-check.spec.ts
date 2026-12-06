import { IEvent } from '../../../core/interfaces/event/event';
import { IEventTickets } from '../../../core/interfaces/ticket/event-tickets';
import { FCanPublish, FPublishChecks } from './publish-check';

const VNow = Date.parse('2027-01-01T00:00:00Z');

const VEvent: IEvent = {
  id: 'e1',
  name: 'Rock in Rio Warm-up',
  description: null,
  category: 'Concert',
  startsAt: '2027-07-05T12:00:00Z',
  endsAt: null,
  status: 'draft',
  organizerId: 'me',
  venue: {
    id: 'v1',
    name: 'Jeunesse Arena',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brasil',
  },
  flyerKey: null,
  flyerUrl: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

function FTickets(VTicketCount: number): IEventTickets {
  return {
    eventId: 'e1',
    sections: [
      {
        sectionId: 's1',
        name: 'Floor',
        type: 'general_admission',
        capacity: 2000,
        ticketCount: VTicketCount,
        currentBatch: null,
        batches: VTicketCount
          ? [
              { number: 1, price: 120, quantity: 1000, available: 1000 },
              { number: 2, price: 150, quantity: VTicketCount - 1000, available: 500 },
            ]
          : [],
      },
    ],
  };
}

describe('publish-check', () => {
  it('is ready with tickets and a future date, even without a flyer', () => {
    const VChecks = FPublishChecks(VEvent, FTickets(1500), VNow);

    expect(VChecks.map((VCheck) => [VCheck.label, VCheck.done, VCheck.detail])).toEqual([
      ['Venue chosen', true, 'Jeunesse Arena'],
      ['Flyer uploaded', false, 'Optional, but buyers notice it'],
      ['Tickets generated', true, '1,500 in 2 batches'],
      ['Date in the future', true, 'Jul 05, 2027'],
    ]);
    expect(FCanPublish(VChecks)).toBe(true);
  });

  it('is not ready without tickets', () => {
    expect(FCanPublish(FPublishChecks(VEvent, FTickets(0), VNow))).toBe(false);
  });

  it('is not ready once the event started', () => {
    const VChecks = FPublishChecks(VEvent, FTickets(1500), Date.parse('2027-07-06T00:00:00Z'));
    expect(VChecks[3].detail).toBe('The event has already started');
    expect(FCanPublish(VChecks)).toBe(false);
  });
});
