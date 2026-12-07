import { ParamMap, Params } from '@angular/router';
import { IEventQuery } from '../../../core/interfaces/event/event-query';

export interface ICategoryChip {
  label: string;
  category: string | null;
}

export interface IEventListFilters {
  search: string;
  city: string;
  category: string | null;
  date: string;
  page: number;
}

export interface IDateRange {
  from: string;
  to: string;
}

export const VEventCategoryChips: ICategoryChip[] = [
  { label: 'All', category: null },
  { label: 'Concerts', category: 'Concert' },
  { label: 'Theater', category: 'Theater' },
  { label: 'Festivals', category: 'Festival' },
  { label: 'Stand-up', category: 'Stand-up' },
  { label: 'Sports', category: 'Sports' },
];

const VDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Reads the event list filters and page from the URL, ignoring invalid dates and out-of-range pages. */
export function FParseEventFilters(VParams: ParamMap): IEventListFilters {
  const VRawDate = (VParams.get('date') ?? '').trim();
  const VRawPage = Number(VParams.get('page'));
  const VPage = Number.isInteger(VRawPage) && VRawPage >= 1 ? VRawPage : 1;

  return {
    search: (VParams.get('search') ?? '').trim(),
    city: (VParams.get('city') ?? '').trim(),
    category: FNormalizeCategory(VParams.get('category')),
    date: FDateRange(VRawDate) ? VRawDate : '',
    page: VPage,
  };
}

/** Converts a `YYYY-MM-DD` date in the browser's time zone into the UTC `[from, to)` window for `GET /api/events`. */
export function FDateRange(VDate: string): IDateRange | null {
  const VMatch = VDatePattern.exec(VDate);
  if (!VMatch) {
    return null;
  }

  const VYear = Number(VMatch[1]);
  const VMonth = Number(VMatch[2]);
  const VDay = Number(VMatch[3]);
  const VStart = new Date(VYear, VMonth - 1, VDay, 0, 0, 0, 0);

  if (
    VStart.getFullYear() !== VYear ||
    VStart.getMonth() !== VMonth - 1 ||
    VStart.getDate() !== VDay
  ) {
    return null;
  }

  const VEnd = new Date(VYear, VMonth - 1, VDay + 1, 0, 0, 0, 0);
  return { from: VStart.toISOString(), to: VEnd.toISOString() };
}

/** Builds the `GET /api/events` query from the active filters and page size. */
export function FToEventQuery(VFilters: IEventListFilters, VPageSize: number): IEventQuery {
  const VRange = VFilters.date ? FDateRange(VFilters.date) : null;
  return {
    search: VFilters.search || null,
    city: VFilters.city || null,
    category: VFilters.category || null,
    from: VRange?.from ?? null,
    to: VRange?.to ?? null,
    page: VFilters.page,
    pageSize: VPageSize,
  };
}

/** Serializes the filters for the URL, using `null` to drop empty values and page 1. */
export function FToQueryParams(VFilters: IEventListFilters): Params {
  return {
    search: VFilters.search.trim() || null,
    city: VFilters.city.trim() || null,
    category: VFilters.category || null,
    date: VFilters.date || null,
    page: VFilters.page > 1 ? VFilters.page : null,
  };
}

export function FHasActiveFilters(VFilters: IEventListFilters): boolean {
  return Boolean(VFilters.search || VFilters.city || VFilters.category || VFilters.date);
}

function FNormalizeCategory(VValue: string | null): string | null {
  const VTrimmed = (VValue ?? '').trim();
  if (!VTrimmed) {
    return null;
  }
  const VMatched = VEventCategoryChips.find(
    (VChip) => VChip.category?.toLowerCase() === VTrimmed.toLowerCase(),
  );
  return VMatched ? VMatched.category : VTrimmed;
}
