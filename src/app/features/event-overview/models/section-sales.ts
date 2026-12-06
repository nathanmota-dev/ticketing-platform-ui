import { TBadgeVariant } from '../../../core/components/badge/badge';
import { IEventTickets } from '../../../core/interfaces/ticket/event-tickets';
import { ISectionTickets } from '../../../core/interfaces/ticket/section-tickets';

/** One line of "Sales by section". `taken` counts sold and reserved tickets: the API doesn't split them. */
export interface ISectionSales {
  id: string;
  name: string;
  type: string;
  onSale: { number: number; price: number } | null;
  taken: number;
  tickets: number;
  status: string;
  badge: TBadgeVariant;
}

/** A batch chip, such as "Floor · B2 on sale". */
export interface IBatchChip {
  key: string;
  label: string;
  badge: TBadgeVariant;
}

export interface ITicketTotals {
  tickets: number;
  taken: number;
  available: number;
  sections: number;
}

export function FTicketTotals(VTickets: IEventTickets): ITicketTotals {
  const VTotals = { tickets: 0, taken: 0, available: 0, sections: 0 };
  for (const VSection of VTickets.sections) {
    const VAvailable = FAvailable(VSection);
    VTotals.tickets += VSection.ticketCount;
    VTotals.available += VAvailable;
    VTotals.taken += VSection.ticketCount - VAvailable;
    VTotals.sections += VAvailable > 0 ? 1 : 0;
  }
  return VTotals;
}

/** `VPublished` is false for drafts and cancelled events: they have batches, but nothing is on sale. */
export function FSectionSales(VTickets: IEventTickets, VPublished: boolean): ISectionSales[] {
  return VTickets.sections.map((VSection) => {
    const VAvailable = FAvailable(VSection);
    const [VStatus, VBadge]: [string, TBadgeVariant] =
      VSection.ticketCount === 0
        ? ['No tickets', 'outline']
        : VSection.currentBatch === null
          ? ['Sold out', 'danger']
          : VPublished
            ? ['On sale', 'success']
            : ['Not on sale', 'outline'];
    return {
      id: VSection.sectionId,
      name: VSection.name,
      type: VSection.type === 'seated' ? 'Seated' : 'General admission',
      onSale:
        VPublished && VSection.currentBatch
          ? { number: VSection.currentBatch.number, price: VSection.currentBatch.price }
          : null,
      taken: VSection.ticketCount - VAvailable,
      tickets: VSection.ticketCount,
      status: VStatus,
      badge: VBadge,
    };
  });
}

export function FBatchChips(VTickets: IEventTickets, VPublished: boolean): IBatchChip[] {
  return VTickets.sections.flatMap((VSection) =>
    VSection.batches.map((VBatch) => {
      const [VState, VBadge]: [string, TBadgeVariant] =
        VBatch.available === 0
          ? ['sold out', 'outline']
          : !VPublished
            ? ['not on sale', 'outline']
            : VSection.currentBatch?.number === VBatch.number
              ? ['on sale', 'success']
              : ['next', 'primary'];
      return {
        key: `${VSection.sectionId}-${VBatch.number}`,
        label: `${VSection.name} · B${VBatch.number} ${VState}`,
        badge: VBadge,
      };
    }),
  );
}

function FAvailable(VSection: ISectionTickets): number {
  return VSection.batches.reduce((VSum, VBatch) => VSum + VBatch.available, 0);
}
