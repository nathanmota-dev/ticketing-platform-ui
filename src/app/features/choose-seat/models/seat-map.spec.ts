import { ISeatTicket } from '../../../core/interfaces/ticket/seat-ticket';
import { ISectionSeats } from '../../../core/interfaces/ticket/section-seats';
import {
  FApplySeatChanges,
  FBuildCreateBookingRequest,
  FGroupSeatsByRow,
} from './seat-map';

function FSeat(
  VId: string,
  VRow: string,
  VNumber: number,
  VBatchNumber: number | null,
  VStatus: ISeatTicket['status'],
): ISeatTicket {
  return {
    seatId: VId,
    row: VRow,
    number: VNumber,
    ticketId: VBatchNumber === null ? null : `ticket-${VId}`,
    batchNumber: VBatchNumber,
    price: VBatchNumber === null ? null : VBatchNumber * 100,
    status: VStatus,
  };
}

describe('seat-map model', () => {
  it('groups seats by row preserving row order and sorting seat numbers ascending', () => {
    const VRows = FGroupSeatsByRow([
      FSeat('b2', 'B', 2, 1, 'available'),
      FSeat('a3', 'A', 3, 1, 'available'),
      FSeat('b1', 'B', 1, 1, 'taken'),
      FSeat('a1', 'A', 1, 1, 'available'),
    ]);

    expect(VRows.map((VRow) => VRow.label)).toEqual(['B', 'A']);
    expect(VRows[0].seats.map((VSeat) => VSeat.number)).toEqual([1, 2]);
    expect(VRows[1].seats.map((VSeat) => VSeat.number)).toEqual([1, 3]);
  });

  it('opens batch 2 when the last free ticket of batch 1 becomes taken via SSE', () => {
    const VMap: ISectionSeats = {
      eventId: 'e1',
      section: {
        sectionId: 'sec-1',
        name: 'Lower Seats',
        type: 'seated',
        capacity: 3,
        ticketCount: 3,
        currentBatch: { number: 1, price: 100, quantity: 1, available: 1 },
        batches: [
          { number: 1, price: 100, quantity: 1, available: 1 },
          { number: 2, price: 200, quantity: 2, available: 2 },
        ],
      },
      seats: [
        FSeat('s1', 'A', 1, 1, 'available'),
        FSeat('s2', 'B', 1, 2, 'not_on_sale'),
        FSeat('s3', 'B', 2, 2, 'not_on_sale'),
      ],
    };

    const VUpdated = FApplySeatChanges(VMap, [
      { sectionId: 'sec-1', seatId: 's1', ticketId: 'ticket-s1', status: 'taken' },
    ]);

    expect(VUpdated.seats.find((VSeat) => VSeat.seatId === 's1')?.status).toBe('taken');
    expect(VUpdated.seats.find((VSeat) => VSeat.seatId === 's2')?.status).toBe('available');
    expect(VUpdated.seats.find((VSeat) => VSeat.seatId === 's3')?.status).toBe('available');
    expect(VUpdated.section.currentBatch?.number).toBe(2);
    expect(VUpdated.section.batches[0].available).toBe(0);
    expect(VUpdated.section.batches[1].available).toBe(2);
  });

  it('reopens batch 1 and puts batch 2 back to not_on_sale when a batch 1 ticket is released', () => {
    const VMap: ISectionSeats = {
      eventId: 'e1',
      section: {
        sectionId: 'sec-1',
        name: 'Lower Seats',
        type: 'seated',
        capacity: 2,
        ticketCount: 2,
        currentBatch: { number: 2, price: 200, quantity: 1, available: 1 },
        batches: [
          { number: 1, price: 100, quantity: 1, available: 0 },
          { number: 2, price: 200, quantity: 1, available: 1 },
        ],
      },
      seats: [
        FSeat('s1', 'A', 1, 1, 'taken'),
        FSeat('s2', 'B', 1, 2, 'available'),
      ],
    };

    const VUpdated = FApplySeatChanges(VMap, [
      { sectionId: 'sec-1', seatId: 's1', ticketId: 'ticket-s1', status: 'available' },
    ]);

    expect(VUpdated.seats.find((VSeat) => VSeat.seatId === 's1')?.status).toBe('available');
    expect(VUpdated.seats.find((VSeat) => VSeat.seatId === 's2')?.status).toBe('not_on_sale');
    expect(VUpdated.section.currentBatch?.number).toBe(1);
  });

  it('ignores seat changes belonging to other sections', () => {
    const VMap: ISectionSeats = {
      eventId: 'e1',
      section: {
        sectionId: 'sec-1',
        name: 'Lower Seats',
        type: 'seated',
        capacity: 1,
        ticketCount: 1,
        currentBatch: { number: 1, price: 100, quantity: 1, available: 1 },
        batches: [{ number: 1, price: 100, quantity: 1, available: 1 }],
      },
      seats: [FSeat('s1', 'A', 1, 1, 'available')],
    };

    const VUpdated = FApplySeatChanges(VMap, [
      { sectionId: 'sec-other', seatId: 's1', ticketId: 'ticket-s1', status: 'taken' },
    ]);

    expect(VUpdated).toBe(VMap);
  });

  it('builds a clean booking request combining seated tickets and general admission quantities', () => {
    const VRequest = FBuildCreateBookingRequest(
      'event-1',
      [
        {
          ticketId: 't-1',
          seatId: 's-1',
          sectionId: 'sec-seated',
          sectionName: 'Lower Seats',
          row: 'D',
          number: 8,
          price: 280,
        },
      ],
      [
        { sectionId: 'sec-ga', sectionName: 'Floor', quantity: 2, unitPrice: 180, available: 50 },
        { sectionId: 'sec-empty', sectionName: 'Pit', quantity: 0, unitPrice: 200, available: 10 },
      ],
    );

    expect(VRequest).toEqual({
      eventId: 'event-1',
      ticketIds: ['t-1'],
      generalAdmission: [{ sectionId: 'sec-ga', quantity: 2 }],
    });
  });
});
