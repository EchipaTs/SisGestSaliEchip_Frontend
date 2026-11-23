import { HttpErrorResponse } from '@angular/common/http';
import { getErrorMessage } from './error-message';

describe('getErrorMessage', () => {
  it('returns the plain text sent by the backend for logic errors', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: 'Există deja un utilizator cu acest email.',
    });
    expect(getErrorMessage(err)).toBe('Există deja un utilizator cu acest email.');
  });

  it('joins the messages from ProblemDetails validation errors', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: {
        title: 'One or more validation errors occurred.',
        errors: { Resource: ['The Resource field is required.'], Building: ['Required.'] },
      },
    });
    expect(getErrorMessage(err)).toBe('The Resource field is required. Required.');
  });

  it('explains that the server is unreachable when the status is 0', () => {
    expect(getErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('Serverul nu răspunde');
  });

  it('returns a not-found message for 404 without a body', () => {
    const err = new HttpErrorResponse({ status: 404, error: null });
    expect(getErrorMessage(err)).toBe('Elementul căutat nu a fost găsit.');
  });

  it('falls back to a server message for an empty body or empty errors', () => {
    expect(getErrorMessage(new HttpErrorResponse({ status: 500, error: '   ' }))).toBe(
      'A apărut o eroare la server.',
    );
    expect(getErrorMessage(new HttpErrorResponse({ status: 400, error: { errors: {} } }))).toBe(
      'A apărut o eroare la server.',
    );
    expect(getErrorMessage(new HttpErrorResponse({ status: 400, error: { errors: 'x' } }))).toBe(
      'A apărut o eroare la server.',
    );
  });

  it('uses the message of a normal Error', () => {
    expect(getErrorMessage(new Error('Serviciul nu este disponibil.'))).toBe(
      'Serviciul nu este disponibil.',
    );
  });

  it('handles values that are not errors', () => {
    expect(getErrorMessage(undefined)).toBe('A apărut o eroare neașteptată.');
    expect(getErrorMessage('boom')).toBe('A apărut o eroare neașteptată.');
  });
});
