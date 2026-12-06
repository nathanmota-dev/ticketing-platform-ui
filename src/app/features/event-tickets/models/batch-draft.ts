import { ISectionTickets } from '../../../core/interfaces/ticket/section-tickets';
import { ITicketBatchRequest } from '../../../core/interfaces/ticket/ticket-batch-request';

/**
 * The next batch of a section as typed in its form. `quantity` is only for general admission (empty means every
 * place left); `rows` is only for seated sections and starts with every row that has seats without tickets.
 */
export interface IBatchDraft {
  price: string;
  quantity: string;
  rows: string[];
}

export type TBatchDraftField = keyof IBatchDraft;
export type TBatchDraftErrors = Partial<Record<TBatchDraftField, string>>;

/** The API's default `Tickets:MinPrice`, Stripe's smallest charge rounded up. */
export const VMinTicketPrice = 1;
export const VMaxTicketPrice = 1_000_000;
/** The API takes at most this many row labels in a batch. */
export const VMaxBatchRows = 500;

const VPricePattern = /^\d+([.,]\d{1,2})?$/;
const VQuantityPattern = /^\d+$/;

export function FEmptyBatchDraft(VFreeRows: string[] = []): IBatchDraft {
  return { price: '', quantity: '', rows: [...VFreeRows] };
}

/** Places of the section that don't have a ticket yet. */
export function FPlacesLeft(VSection: ISectionTickets): number {
  return Math.max(VSection.capacity - VSection.ticketCount, 0);
}

/** Checks the draft against the section, the same rules the API applies. An empty object means it's valid. */
export function FValidateBatchDraft(
  VDraft: IBatchDraft,
  VSection: ISectionTickets,
  VFreeRows: string[] = [],
): TBatchDraftErrors {
  const VErrors: TBatchDraftErrors = {};
  const VPrice = VDraft.price.trim();

  if (!VPrice) {
    VErrors.price = 'Enter the price of each ticket.';
  } else if (!VPricePattern.test(VPrice)) {
    VErrors.price = 'Enter a price like 120 or 120.50.';
  } else {
    const VValue = FParsePrice(VPrice);
    if (VValue < VMinTicketPrice) {
      VErrors.price = `The price must be at least R$ ${VMinTicketPrice.toFixed(2)}.`;
    } else if (VValue > VMaxTicketPrice) {
      VErrors.price = 'The price can be at most R$ 1,000,000.00.';
    }
  }

  if (VSection.type === 'general_admission') {
    const VQuantity = VDraft.quantity.trim();
    const VPlacesLeft = FPlacesLeft(VSection);
    if (VQuantity && !VQuantityPattern.test(VQuantity)) {
      VErrors.quantity = 'Enter a whole number of tickets.';
    } else if (VQuantity && Number(VQuantity) < 1) {
      VErrors.quantity = 'Enter at least 1 ticket.';
    } else if (VQuantity && Number(VQuantity) > VPlacesLeft) {
      VErrors.quantity = `Only ${VPlacesLeft.toLocaleString('en-US')} places are left.`;
    }
  } else if (VDraft.rows.length === 0) {
    VErrors.rows = 'Choose at least one row.';
  } else if (VDraft.rows.length > VMaxBatchRows && VDraft.rows.length < VFreeRows.length) {
    VErrors.rows = `Choose at most ${VMaxBatchRows} rows, or all of them.`;
  }

  return VErrors;
}

/**
 * The request for the draft. Leaves `quantity` out when empty and `rows` out when every free row is chosen,
 * so the API takes every place left.
 */
export function FToBatchRequest(
  VDraft: IBatchDraft,
  VSection: ISectionTickets,
  VFreeRows: string[],
): ITicketBatchRequest {
  const VRequest: ITicketBatchRequest = {
    sectionId: VSection.sectionId,
    price: FParsePrice(VDraft.price.trim()),
  };

  if (VSection.type === 'general_admission') {
    const VQuantity = VDraft.quantity.trim();
    if (VQuantity) {
      VRequest.quantity = Number(VQuantity);
    }
  } else {
    const VAllRows =
      VDraft.rows.length === VFreeRows.length &&
      VFreeRows.every((VRow) => VDraft.rows.includes(VRow));
    if (!VAllRows) {
      // Keep the venue's order, whatever order the rows were clicked in.
      VRequest.rows = VFreeRows.filter((VRow) => VDraft.rows.includes(VRow));
    }
  }

  return VRequest;
}

/** `120,5` and `120.5` both mean 120.50. */
function FParsePrice(VPrice: string): number {
  return Math.round(Number(VPrice.replace(',', '.')) * 100) / 100;
}
