import { ICreateBookingRequest } from '../../../core/interfaces/booking/create-booking-request';
import { ISeatChangeItem } from '../../../core/interfaces/ticket/seat-change';
import { ISeatTicket } from '../../../core/interfaces/ticket/seat-ticket';
import { ISectionSeats } from '../../../core/interfaces/ticket/section-seats';
import { ITicketBatchStock } from '../../../core/interfaces/ticket/ticket-batch-stock';

/** Maximum number of tickets allowed in a single booking (`CreateBookingRequest.MaxTickets`). */
export const VMaxBookingTickets = 10;

/** One row of seats in a seated section map. */
export interface ISeatRow {
  label: string;
  seats: ISeatTicket[];
}

/** A seated ticket currently selected by the buyer before reserving. */
export interface ISelectedSeat {
  ticketId: string;
  seatId: string;
  sectionId: string;
  sectionName: string;
  row: string;
  number: number;
  price: number;
}

/** A general admission section quantity selected by the buyer before reserving. */
export interface ISelectedGeneralAdmission {
  sectionId: string;
  sectionName: string;
  quantity: number;
  unitPrice: number;
  available: number;
}

/** Groups a section's seats by row in API order, sorting seats within each row by seat number. */
export function FGroupSeatsByRow(VSeats: readonly ISeatTicket[]): ISeatRow[] {
  const VRows = new Map<string, ISeatTicket[]>();
  for (const VSeat of VSeats) {
    const VExisting = VRows.get(VSeat.row);
    if (VExisting) {
      VExisting.push(VSeat);
    } else {
      VRows.set(VSeat.row, [VSeat]);
    }
  }

  return Array.from(VRows.entries()).map(([VLabel, VRowSeats]) => ({
    label: VLabel,
    seats: [...VRowSeats].sort((VA, VB) => VA.number - VB.number),
  }));
}

/**
 * Applies SSE `seats` deltas to a loaded section map and recalculates the active batch on sale.
 * Per `Docs/assentos-em-tempo-real.md`, `available` means the ticket is free again; only free tickets
 * belonging to the lowest batch number with at least one free ticket are `available` on the map,
 * while free tickets in later batches become `not_on_sale`.
 */
export function FApplySeatChanges(
  VSectionSeats: ISectionSeats,
  VChanges: readonly ISeatChangeItem[],
): ISectionSeats {
  const VRelevant = VChanges.filter((VItem) => VItem.sectionId === VSectionSeats.section.sectionId);
  if (VRelevant.length === 0) {
    return VSectionSeats;
  }

  const VChangeBySeatId = new Map<string, ISeatChangeItem>();
  for (const VItem of VRelevant) {
    VChangeBySeatId.set(VItem.seatId, VItem);
  }

  // First pass: track which tickets are free vs taken (ignoring which batch is currently on sale).
  const VWithTicketState = VSectionSeats.seats.map((VSeat) => {
    const VDelta = VChangeBySeatId.get(VSeat.seatId);
    if (!VDelta) {
      return VSeat;
    }
    return {
      ...VSeat,
      status: VDelta.status,
    };
  });

  // Find the lowest batch number that still has at least one free ticket.
  const VFreeCountsByBatch = new Map<number, number>();
  let VActiveBatchNumber: number | null = null;

  for (const VSeat of VWithTicketState) {
    if (VSeat.ticketId === null || VSeat.batchNumber === null || VSeat.status === 'taken') {
      continue;
    }
    VFreeCountsByBatch.set(VSeat.batchNumber, (VFreeCountsByBatch.get(VSeat.batchNumber) ?? 0) + 1);
    if (VActiveBatchNumber === null || VSeat.batchNumber < VActiveBatchNumber) {
      VActiveBatchNumber = VSeat.batchNumber;
    }
  }

  // Second pass: project active-batch availability onto every seat.
  const VNextSeats: ISeatTicket[] = VWithTicketState.map((VSeat) => {
    if (VSeat.ticketId === null || VSeat.batchNumber === null) {
      return { ...VSeat, status: 'not_on_sale' };
    }
    if (VSeat.status === 'taken') {
      return VSeat;
    }
    return {
      ...VSeat,
      status: VSeat.batchNumber === VActiveBatchNumber ? 'available' : 'not_on_sale',
    };
  });

  const VNextBatches: ITicketBatchStock[] = VSectionSeats.section.batches.map((VBatch) => ({
    ...VBatch,
    available: VFreeCountsByBatch.get(VBatch.number) ?? 0,
  }));

  const VNextCurrentBatch =
    VActiveBatchNumber === null
      ? null
      : (VNextBatches.find((VBatch) => VBatch.number === VActiveBatchNumber) ?? null);

  return {
    ...VSectionSeats,
    section: {
      ...VSectionSeats.section,
      currentBatch: VNextCurrentBatch,
      batches: VNextBatches,
    },
    seats: VNextSeats,
  };
}

/** Builds the `POST /api/bookings` payload from selected seats and general admission items. */
export function FBuildCreateBookingRequest(
  VEventId: string,
  VSelectedSeats: readonly ISelectedSeat[],
  VSelectedGa: readonly ISelectedGeneralAdmission[],
): ICreateBookingRequest {
  return {
    eventId: VEventId,
    ticketIds: VSelectedSeats.map((VSeat) => VSeat.ticketId),
    generalAdmission: VSelectedGa.filter((VItem) => VItem.quantity > 0).map((VItem) => ({
      sectionId: VItem.sectionId,
      quantity: VItem.quantity,
    })),
  };
}
