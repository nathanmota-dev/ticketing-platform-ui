import { convertToParamMap } from '@angular/router';
import {
  FDateRange,
  FHasActiveFilters,
  FParseEventFilters,
  FToEventQuery,
  FToQueryParams,
} from './event-filters';

describe('event-filters', () => {
  it('parses valid query params and normalizes category casing', () => {
    const VFilters = FParseEventFilters(
      convertToParamMap({
        search: ' Coldplay ',
        city: ' London ',
        category: 'concert',
        date: '2027-03-16',
        page: '3',
      }),
    );

    expect(VFilters).toEqual({
      search: 'Coldplay',
      city: 'London',
      category: 'Concert',
      date: '2027-03-16',
      page: 3,
    });
  });

  it('ignores invalid dates and non-positive pages', () => {
    const VFilters = FParseEventFilters(
      convertToParamMap({
        date: '2027-02-31',
        page: '-2',
      }),
    );

    expect(VFilters).toEqual({
      search: '',
      city: '',
      category: null,
      date: '',
      page: 1,
    });
  });

  it('converts a valid date to a 24-hour local-day ISO window', () => {
    const VRange = FDateRange('2027-05-10');
    expect(VRange).not.toBeNull();
    const VFrom = new Date(VRange!.from);
    const VTo = new Date(VRange!.to);
    expect(VFrom.getFullYear()).toBe(2027);
    expect(VFrom.getMonth()).toBe(4);
    expect(VFrom.getDate()).toBe(10);
    expect(VTo.getTime() - VFrom.getTime()).toBe(24 * 60 * 60 * 1000);
  });

  it('builds the API query without from/to when no date is set', () => {
    const VQuery = FToEventQuery(
      { search: 'Hamlet', city: '', category: 'Theater', date: '', page: 2 },
      12,
    );

    expect(VQuery).toEqual({
      search: 'Hamlet',
      city: null,
      category: 'Theater',
      from: null,
      to: null,
      page: 2,
      pageSize: 12,
    });
  });

  it('serializes filters for the URL, omitting empty values and page 1', () => {
    expect(
      FToQueryParams({ search: '', city: 'London', category: null, date: '', page: 1 }),
    ).toEqual({
      search: null,
      city: 'London',
      category: null,
      date: null,
      page: null,
    });

    expect(
      FToQueryParams({ search: 'Adele', city: '', category: 'Concert', date: '2027-04-02', page: 2 }),
    ).toEqual({
      search: 'Adele',
      city: null,
      category: 'Concert',
      date: '2027-04-02',
      page: 2,
    });
  });

  it('detects whether any filter is active', () => {
    expect(
      FHasActiveFilters({ search: '', city: '', category: null, date: '', page: 2 }),
    ).toBe(false);
    expect(
      FHasActiveFilters({ search: 'Rock', city: '', category: null, date: '', page: 1 }),
    ).toBe(true);
  });
});
