import { ISectionTickets } from '../../../core/interfaces/ticket/section-tickets';
import {
  FEmptyBatchDraft,
  FPlacesLeft,
  FToBatchRequest,
  FValidateBatchDraft,
  IBatchDraft,
} from './batch-draft';

const VFloor: ISectionTickets = {
  sectionId: 's-floor',
  name: 'Floor',
  type: 'general_admission',
  capacity: 1000,
  ticketCount: 800,
  currentBatch: null,
  batches: [],
};

const VSeats: ISectionTickets = {
  sectionId: 's-seats',
  name: 'Seats',
  type: 'seated',
  capacity: 500,
  ticketCount: 250,
  currentBatch: null,
  batches: [],
};

const VFreeRows = ['F', 'G', 'H'];

function FDraft(VChanges: Partial<IBatchDraft> = {}): IBatchDraft {
  return { ...FEmptyBatchDraft(VFreeRows), price: '120', ...VChanges };
}

describe('batch-draft', () => {
  it('starts with every free row chosen', () => {
    expect(FEmptyBatchDraft(VFreeRows)).toEqual({ price: '', quantity: '', rows: ['F', 'G', 'H'] });
  });

  it('counts the places left of a section, never below zero', () => {
    expect(FPlacesLeft(VFloor)).toBe(200);
    expect(FPlacesLeft({ ...VFloor, ticketCount: 1200 })).toBe(0);
  });

  it.each([
    ['', 'Enter the price of each ticket.'],
    ['abc', 'Enter a price like 120 or 120.50.'],
    ['12.345', 'Enter a price like 120 or 120.50.'],
    ['-5', 'Enter a price like 120 or 120.50.'],
    ['0.99', 'The price must be at least R$ 1.00.'],
    ['1000000.01', 'The price can be at most R$ 1,000,000.00.'],
  ])('rejects the price %j', (VPrice, VMessage) => {
    expect(FValidateBatchDraft(FDraft({ price: VPrice }), VFloor).price).toBe(VMessage);
  });

  it('accepts a price with a comma or a dot', () => {
    expect(FValidateBatchDraft(FDraft({ price: '120,5' }), VFloor)).toEqual({});
    expect(FValidateBatchDraft(FDraft({ price: '1' }), VFloor)).toEqual({});
  });

  it.each([
    ['1.5', 'Enter a whole number of tickets.'],
    ['0', 'Enter at least 1 ticket.'],
    ['201', 'Only 200 places are left.'],
  ])('rejects the quantity %j', (VQuantity, VMessage) => {
    expect(FValidateBatchDraft(FDraft({ quantity: VQuantity }), VFloor).quantity).toBe(VMessage);
  });

  it('needs at least one row in a seated section', () => {
    expect(FValidateBatchDraft(FDraft({ rows: [] }), VSeats, VFreeRows).rows).toBe(
      'Choose at least one row.',
    );
  });

  it('sends the quantity only when typed', () => {
    expect(FToBatchRequest(FDraft({ price: '120,5' }), VFloor, [])).toEqual({
      sectionId: 's-floor',
      price: 120.5,
    });
    expect(FToBatchRequest(FDraft({ quantity: ' 150 ' }), VFloor, [])).toEqual({
      sectionId: 's-floor',
      price: 120,
      quantity: 150,
    });
  });

  it("sends the rows in the venue's order, or none when every free row is chosen", () => {
    expect(FToBatchRequest(FDraft(), VSeats, VFreeRows)).toEqual({
      sectionId: 's-seats',
      price: 120,
    });
    expect(FToBatchRequest(FDraft({ rows: ['H', 'F'] }), VSeats, VFreeRows)).toEqual({
      sectionId: 's-seats',
      price: 120,
      rows: ['F', 'H'],
    });
  });
});
