import { FSafeReturnUrl } from './auth-redirect';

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
