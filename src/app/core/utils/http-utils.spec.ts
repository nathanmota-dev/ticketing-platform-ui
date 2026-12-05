import { FResolveUrl, FToHttpParams } from './http-utils';

describe('FResolveUrl', () => {
  it('fills every placeholder', () => {
    expect(FResolveUrl('/venues/{id}/sections/{sectionId}', { id: 'a1', sectionId: 'b2' })).toBe(
      '/venues/a1/sections/b2',
    );
  });

  it('encodes the values', () => {
    expect(FResolveUrl('/events/{id}', { id: '../users?x=1' })).toBe('/events/..%2Fusers%3Fx%3D1');
  });

  it('fails when a value is missing', () => {
    expect(() => FResolveUrl('/events/{eventId}/tickets', {})).toThrow('{eventId}');
  });
});

describe('FToHttpParams', () => {
  it('keeps filled values and leaves out empty ones', () => {
    const VParams = FToHttpParams({
      search: 'rock',
      city: '',
      category: null,
      from: undefined,
      page: 2,
      pageSize: 0,
    });
    expect(VParams.toString()).toBe('search=rock&page=2&pageSize=0');
  });

  it('gives no params without a query', () => {
    expect(FToHttpParams().keys()).toEqual([]);
  });
});
