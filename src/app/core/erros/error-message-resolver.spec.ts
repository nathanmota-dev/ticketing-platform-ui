import { HttpErrorResponse } from '@angular/common/http';
import {
  FActionErrorMessage,
  FLoadErrorMessage,
  FResourceError,
  FToAppError,
} from './error-message-resolver';
import { VDefaultErrorMessage, VErrorMessages } from './error-messages';

function FHttpError(VStatus: number, VBody: unknown): HttpErrorResponse {
  return new HttpErrorResponse({ status: VStatus, error: VBody });
}

describe('FToAppError', () => {
  it('keeps a known API error with the front-end message', () => {
    const VResult = FToAppError(
      FHttpError(409, { code: 'EmailAlreadyInUse', message: 'Email is already in use.' }),
    );
    expect(VResult).toEqual({
      status: 409,
      code: 'EmailAlreadyInUse',
      message: VErrorMessages.EmailAlreadyInUse,
    });
  });

  it('keeps the field errors of InvalidParameters', () => {
    const VResult = FToAppError(
      FHttpError(400, {
        code: 'InvalidParameters',
        message: 'One or more fields are invalid.',
        errors: { email: ['The Email field is not a valid e-mail address.'], name: [42] },
      }),
    );
    expect(VResult.code).toBe('InvalidParameters');
    expect(VResult.errors).toEqual({ email: ['The Email field is not a valid e-mail address.'] });
  });

  it('gives the generic message for an exception the API answered as InternalError', () => {
    const VResult = FToAppError(
      FHttpError(500, { code: 'InternalError', message: 'An unexpected error occurred.' }),
    );
    expect(VResult).toEqual({ status: 500, code: 'InternalError', message: VDefaultErrorMessage });
  });

  it.each([
    ['a network failure', FHttpError(0, new ProgressEvent('error'))],
    ['a proxy HTML page', FHttpError(502, '<html><body>Bad Gateway</body></html>')],
    ['a code the front-end does not know', FHttpError(409, { code: 'SomethingNew', message: 'x' })],
    ['a body without a code', FHttpError(500, { title: 'Server Error', detail: 'at Foo.Bar()' })],
    ['an empty body', FHttpError(503, null)],
    ['an inherited property name as code', FHttpError(400, { code: 'toString' })],
  ])('gives the generic message for %s', (_VCase, VError) => {
    const VResult = FToAppError(VError);
    expect(VResult.code).toBeNull();
    expect(VResult.message).toBe(VDefaultErrorMessage);
    expect(VResult.status).toBe(VError.status);
  });

  it('gives the generic message for an error that is not HTTP', () => {
    expect(FToAppError(new TypeError('boom'))).toEqual({
      status: 0,
      code: null,
      message: VDefaultErrorMessage,
    });
  });
});

describe('FResourceError', () => {
  const VAppError = { status: 404, code: 'VenueNotFound', message: VErrorMessages.VenueNotFound };

  it('reads the app error a resource kept as the cause', () => {
    expect(FResourceError(new Error('wrapped', { cause: VAppError }))).toEqual(VAppError);
  });

  it('keeps an app error given directly', () => {
    expect(FResourceError(VAppError)).toEqual(VAppError);
  });

  it('gives the generic message for anything else', () => {
    expect(FResourceError(new TypeError('boom'))).toEqual({
      status: 0,
      code: null,
      message: VDefaultErrorMessage,
    });
  });
});

describe('FLoadErrorMessage', () => {
  it('shows the not-found message for any 404, even without an API code', () => {
    const VError = new Error('wrapped', { cause: { status: 404, code: null, message: 'x' } });
    expect(FLoadErrorMessage(VError, VErrorMessages.EventNotFound)).toBe(
      VErrorMessages.EventNotFound,
    );
  });

  it('keeps the message of any other failure', () => {
    expect(FLoadErrorMessage(new TypeError('boom'), VErrorMessages.EventNotFound)).toBe(
      VDefaultErrorMessage,
    );
  });
});

describe('FActionErrorMessage', () => {
  it('shows the first field message of InvalidParameters', () => {
    expect(
      FActionErrorMessage({
        status: 400,
        code: 'InvalidParameters',
        message: VErrorMessages.InvalidParameters,
        errors: { 'Sections[0].Price': ['Price must be at least 1.00.'] },
      }),
    ).toBe('Price must be at least 1.00.');
  });

  it('shows the message of any other error', () => {
    expect(
      FActionErrorMessage({
        status: 409,
        code: 'SectionCapacityExceeded',
        message: VErrorMessages.SectionCapacityExceeded,
      }),
    ).toBe(VErrorMessages.SectionCapacityExceeded);
  });
});
