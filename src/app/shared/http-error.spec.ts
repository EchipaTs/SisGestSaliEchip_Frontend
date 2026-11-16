import { HttpErrorResponse } from '@angular/common/http';
import { extractError } from './http-error';

describe('extractError', () => {
  it('returns the plain string sent by the backend for logic errors', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: 'Capacitatea trebuie să fie mai mare decât 0.',
    });
    expect(extractError(err)).toBe('Capacitatea trebuie să fie mai mare decât 0.');
  });

  it('joins the messages from ProblemDetails validation errors', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: {
        title: 'One or more validation errors occurred.',
        errors: { Resource: ['The Resource field is required.'], Building: ['Required.'] },
      },
    });
    expect(extractError(err)).toBe('The Resource field is required. Required.');
  });

  it('explains that the server is unreachable when the status is 0', () => {
    const err = new HttpErrorResponse({ status: 0 });
    expect(extractError(err)).toContain('Serverul nu răspunde');
  });

  it('returns a not-found message for 404 without a body', () => {
    const err = new HttpErrorResponse({ status: 404, error: null });
    expect(extractError(err)).toBe('Elementul căutat nu a fost găsit.');
  });

  it('falls back to a generic message for an empty string body', () => {
    const err = new HttpErrorResponse({ status: 500, error: '   ' });
    expect(extractError(err)).toBe('A apărut o eroare la server.');
  });

  it('handles ProblemDetails with an empty errors object', () => {
    const err = new HttpErrorResponse({ status: 400, error: { errors: {} } });
    expect(extractError(err)).toBe('A apărut o eroare la server.');
  });

  it('handles values that are not HTTP errors', () => {
    expect(extractError(new Error('boom'))).toBe('A apărut o eroare neașteptată.');
    expect(extractError(undefined)).toBe('A apărut o eroare neașteptată.');
  });
});
