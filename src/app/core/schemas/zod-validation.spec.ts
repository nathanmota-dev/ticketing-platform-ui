import * as z from 'zod/mini';
import {
  FAddTouched,
  FClearFieldError,
  FValidateSchema,
  FVisibleFieldErrors,
} from './zod-validation';

const VSampleSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1, 'Name is required.'), z.maxLength(5, 'Too long.')),
  email: z.string().check(z.trim(), z.minLength(1, 'Email is required.'), z.email('Invalid email.')),
});

describe('zod-validation', () => {
  it('returns an empty object when the schema passes', () => {
    expect(FValidateSchema(VSampleSchema, { name: 'Ana', email: 'ana@example.com' })).toEqual({});
  });

  it('keeps the first error message per top-level field', () => {
    expect(FValidateSchema(VSampleSchema, { name: '   ', email: '' })).toEqual({
      name: 'Name is required.',
      email: 'Email is required.',
    });
  });

  it('hides untouched client errors until blur or submit, while always showing server errors', () => {
    const VClient = { name: 'Name is required.', email: 'Invalid email.' };
    const VServer = { email: 'Email already in use.' };

    expect(FVisibleFieldErrors(VClient, {}, new Set(), false)).toEqual({});
    expect(FVisibleFieldErrors(VClient, {}, new Set(['name']), false)).toEqual({
      name: 'Name is required.',
    });
    expect(FVisibleFieldErrors(VClient, {}, new Set(), true)).toEqual(VClient);
    expect(FVisibleFieldErrors({}, VServer, new Set(), false)).toEqual(VServer);
  });

  it('adds touched fields immutably and keeps reference when unchanged', () => {
    const VInitial = new Set<'name' | 'email'>(['name']);
    expect(FAddTouched(VInitial, 'name')).toBe(VInitial);

    const VUpdated = FAddTouched(VInitial, 'email');
    expect(VUpdated).not.toBe(VInitial);
    expect(Array.from(VUpdated)).toEqual(['name', 'email']);
  });

  it('clears field errors immutably and keeps reference when absent', () => {
    const VInitial = { name: 'Required' };
    expect(FClearFieldError(VInitial, 'email' as 'name')).toBe(VInitial);
    expect(FClearFieldError(VInitial, 'name')).toEqual({});
  });
});
