import { FIsUnder } from './url-utils';

describe('FIsUnder', () => {
  it.each(['/organizer', '/organizer/events', '/organizer?page=2', '/organizer/events#top'])(
    'finds %s under /organizer',
    (VUrl) => {
      expect(FIsUnder(VUrl, '/organizer')).toBe(true);
    },
  );

  it.each(['/', '/organizers', '/login?returnUrl=/organizer'])('leaves %s out', (VUrl) => {
    expect(FIsUnder(VUrl, '/organizer')).toBe(false);
  });
});
