import { ISectionTickets } from '../../../core/interfaces/ticket/section-tickets';
import { ITicketBatchRequest } from '../../../core/interfaces/ticket/ticket-batch-request';
import { FValidateSchema, TFieldErrors } from '../../../core/schemas/zod-validation';
import {
  FCreateBatchSchema,
  VMaxBatchRows,
  VMaxTicketPrice,
  VMinTicketPrice,
} from '../schemas/batch-schema';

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
export type TBatchDraftErrors = TFieldErrors<TBatchDraftField>;

export { VMaxBatchRows, VMaxTicketPrice, VMinTicketPrice };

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
  return FValidateSchema<TBatchDraftField>(FCreateBatchSchema(VSection, VFreeRows), VDraft);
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
