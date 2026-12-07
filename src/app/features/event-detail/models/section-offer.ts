import { IEventTickets } from '../../../core/interfaces/ticket/event-tickets';
import { ISectionTickets } from '../../../core/interfaces/ticket/section-tickets';
import { TVenueSectionType } from '../../../core/interfaces/venue/venue-section-type';

const VLowStockThreshold = 50;

/** One section card in the public "Choose Your Section" grid. */
export interface ISectionOffer {
  sectionId: string;
  name: string;
  type: TVenueSectionType;
  batchCode: string;
  stubTypeLabel: string;
  typeSubtitle: string;
  batchHint: string;
  available: number;
  availabilityLabel: string;
  lowStock: boolean;
  price: number | null;
  actionLabel: string;
  soldOut: boolean;
  disabled: boolean;
}

/**
 * Turns the event's ticket availability into section cards for buyers.
 * Venue sections with no generated tickets are omitted so buyers only see sections on sale or sold out.
 */
export function FToSectionOffers(VTickets: IEventTickets, VCanBuy: boolean): ISectionOffer[] {
  return VTickets.sections
    .filter((VSection) => VSection.ticketCount > 0)
    .map((VSection) => FBuildSectionOffer(VSection, VCanBuy));
}

/** Builds a Google Maps search URL for the venue's directions button. */
export function FBuildDirectionsUrl(
  VName: string,
  VAddress: string | null,
  VCity: string,
  VState: string,
  VCountry: string,
): string {
  const VQuery = [VName, VAddress, VCity, VState, VCountry]
    .map((VPart) => (VPart ?? '').trim())
    .filter(Boolean)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(VQuery)}`;
}

function FBuildSectionOffer(VSection: ISectionTickets, VCanBuy: boolean): ISectionOffer {
  const VBatch = VSection.currentBatch;
  const VSoldOut = VBatch === null;
  const VAvailable = VBatch?.available ?? 0;
  const VLowStock = !VSoldOut && VAvailable <= VLowStockThreshold;
  const VIsSeated = VSection.type === 'seated';

  return {
    sectionId: VSection.sectionId,
    name: VSection.name,
    type: VSection.type,
    batchCode: VBatch ? String(VBatch.number).padStart(2, '0') : '—',
    stubTypeLabel: VIsSeated ? 'SEATED' : 'STANDING',
    typeSubtitle: VIsSeated ? 'Numbered seats' : 'General admission',
    batchHint: FBatchHint(VSection),
    available: VAvailable,
    availabilityLabel: FAvailabilityLabel(VAvailable, VSoldOut, VLowStock),
    lowStock: VLowStock,
    price: VBatch?.price ?? null,
    actionLabel: FActionLabel(VIsSeated, VSoldOut, VCanBuy),
    soldOut: VSoldOut,
    disabled: VSoldOut || !VCanBuy,
  };
}

function FBatchHint(VSection: ISectionTickets): string {
  const VBatch = VSection.currentBatch;
  if (!VBatch) {
    return 'All batches sold out';
  }
  if (VBatch.number === 2) {
    return '1st batch sold out';
  }
  if (VBatch.number > 2) {
    return `Previous ${VBatch.number - 1} batches sold out`;
  }
  if (VSection.batches.length > 1) {
    return `Batch 1 of ${VSection.batches.length}`;
  }
  return '';
}

function FAvailabilityLabel(VAvailable: number, VSoldOut: boolean, VLowStock: boolean): string {
  if (VSoldOut) {
    return 'Sold out';
  }
  const VFormatted = VAvailable.toLocaleString('en-US');
  if (VLowStock) {
    return VAvailable === 1 ? '1 ticket left!' : `${VFormatted} tickets left!`;
  }
  return `${VFormatted} tickets available`;
}

function FActionLabel(VIsSeated: boolean, VSoldOut: boolean, VCanBuy: boolean): string {
  if (VSoldOut) {
    return 'Sold Out';
  }
  if (!VCanBuy) {
    return 'Sales Closed';
  }
  return VIsSeated ? 'Choose Seats' : 'Select Quantity';
}
