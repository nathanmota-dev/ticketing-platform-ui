import * as z from 'zod/mini';
import { ISectionTickets } from '../../../core/interfaces/ticket/section-tickets';

/** The API's default `Tickets:MinPrice`, Stripe's smallest charge rounded up. */
export const VMinTicketPrice = 1;
export const VMaxTicketPrice = 1_000_000;
/** The API takes at most this many row labels in a batch. */
export const VMaxBatchRows = 500;

const VPricePattern = /^\d+([.,]\d{1,2})?$/;
const VQuantityPattern = /^\d+$/;

export function FCreateBatchSchema(VSection: ISectionTickets, VFreeRows: string[] = []) {
  return z
    .object({
      price: z.string(),
      quantity: z.string(),
      rows: z.array(z.string()),
    })
    .check(
      z.superRefine((VDraft, VCtx) => {
        const VPrice = VDraft.price.trim();
        if (!VPrice) {
          VCtx.addIssue({
            code: 'custom',
            path: ['price'],
            message: 'Enter the price of each ticket.',
          });
        } else if (!VPricePattern.test(VPrice)) {
          VCtx.addIssue({
            code: 'custom',
            path: ['price'],
            message: 'Enter a price like 120 or 120.50.',
          });
        } else {
          const VValue = Math.round(Number(VPrice.replace(',', '.')) * 100) / 100;
          if (VValue < VMinTicketPrice) {
            VCtx.addIssue({
              code: 'custom',
              path: ['price'],
              message: `The price must be at least R$ ${VMinTicketPrice.toFixed(2)}.`,
            });
          } else if (VValue > VMaxTicketPrice) {
            VCtx.addIssue({
              code: 'custom',
              path: ['price'],
              message: 'The price can be at most R$ 1,000,000.00.',
            });
          }
        }

        if (VSection.type === 'general_admission') {
          const VQuantity = VDraft.quantity.trim();
          const VPlacesLeft = Math.max(VSection.capacity - VSection.ticketCount, 0);
          if (VQuantity && !VQuantityPattern.test(VQuantity)) {
            VCtx.addIssue({
              code: 'custom',
              path: ['quantity'],
              message: 'Enter a whole number of tickets.',
            });
          } else if (VQuantity && Number(VQuantity) < 1) {
            VCtx.addIssue({
              code: 'custom',
              path: ['quantity'],
              message: 'Enter at least 1 ticket.',
            });
          } else if (VQuantity && Number(VQuantity) > VPlacesLeft) {
            VCtx.addIssue({
              code: 'custom',
              path: ['quantity'],
              message: `Only ${VPlacesLeft.toLocaleString('en-US')} places are left.`,
            });
          }
        } else if (VDraft.rows.length === 0) {
          VCtx.addIssue({
            code: 'custom',
            path: ['rows'],
            message: 'Choose at least one row.',
          });
        } else if (VDraft.rows.length > VMaxBatchRows && VDraft.rows.length < VFreeRows.length) {
          VCtx.addIssue({
            code: 'custom',
            path: ['rows'],
            message: `Choose at most ${VMaxBatchRows} rows, or all of them.`,
          });
        }
      }),
    );
}
