import { FLandingPathFor, FSafeReturnUrl } from './auth-redirect';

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
  it.each([[['admin']], [['organizer']], [['admin', 'customer']]] as const)(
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
