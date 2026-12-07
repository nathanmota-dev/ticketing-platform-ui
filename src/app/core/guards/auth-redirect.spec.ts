import {
  FLandingPathFor,
  FLogoutPathFor,
  FOrganizerReturnUrl,
  FSafeReturnUrl,
} from './auth-redirect';

describe('FSafeReturnUrl', () => {
  it('keeps a path inside the app', () => {
    expect(FSafeReturnUrl('/admin/users?page=2')).toBe('/admin/users?page=2');
  });

  it.each([
    null,
    undefined,
    '',
    'https://evil.example.com',
    '//evil.example.com',
    '/\\evil.example.com',
  ])('goes home instead of %j', (VValue) => {
    expect(FSafeReturnUrl(VValue)).toBe('/home');
  });
});

describe('FLandingPathFor', () => {
  it.each([[['admin']], [['admin', 'customer']], [['organizer', 'admin']]] as const)(
    'sends %j to the admin area',
    (VRoles) => {
      expect(FLandingPathFor(VRoles)).toBe('/admin');
    },
  );

  it.each([[['organizer']], [['organizer', 'customer']]] as const)(
    'sends %j to the organizer events',
    (VRoles) => {
      expect(FLandingPathFor(VRoles)).toBe('/organizer/events');
    },
  );

  it.each([[['customer']], [[]]] as const)('sends %j home', (VRoles) => {
    expect(FLandingPathFor(VRoles)).toBe('/home');
  });
});

describe('FSafeReturnUrl fallback', () => {
  it('goes to the fallback when there is no return url', () => {
    expect(FSafeReturnUrl(null, '/organizer/events')).toBe('/organizer/events');
  });
});

describe('FOrganizerReturnUrl', () => {
  it('goes back only to a path inside the app', () => {
    expect(FOrganizerReturnUrl('/organizer/venues', ['organizer'])).toBe('/organizer/venues');
    expect(FOrganizerReturnUrl('//evil.example.com', ['organizer'])).toBe('/organizer/events');
  });

  it('ignores the return url of a customer', () => {
    expect(FOrganizerReturnUrl('/organizer/venues', ['customer'])).toBe('/create-event');
  });
});

describe('FLogoutPathFor', () => {
  it.each([
    [['customer'], '/login'],
    [['organizer', 'customer'], '/organizer/login'],
    [['organizer', 'admin'], '/login'],
  ] as const)('sends %j to %s', (VRoles, VPath) => {
    expect(FLogoutPathFor(VRoles)).toBe(VPath);
  });
});
