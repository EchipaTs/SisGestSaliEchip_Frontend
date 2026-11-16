import { HttpErrorResponse } from '@angular/common/http';

const SERVER_UNREACHABLE_MESSAGE = 'Serverul nu răspunde. Verifică dacă backend-ul este pornit.';
const NOT_FOUND_MESSAGE = 'Elementul căutat nu a fost găsit.';
const GENERIC_SERVER_MESSAGE = 'A apărut o eroare la server.';
const UNEXPECTED_MESSAGE = 'A apărut o eroare neașteptată.';

/** Răspunsul ASP.NET la erorile de validare automată (ProblemDetails). */
interface ValidationProblemDetails {
  errors: Record<string, string[]>;
}

function isValidationProblemDetails(body: unknown): body is ValidationProblemDetails {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return false;
  }
  const errors = (body as { errors: unknown }).errors;
  return typeof errors === 'object' && errors !== null;
}

/**
 * Transformă o eroare HTTP într-un mesaj pentru utilizator.
 * Tratează ambele formate de eroare ale backend-ului (documentul de predare, 3.4):
 * 1. erori de logică: 400 cu un string simplu în corp;
 * 2. erori de validare automată: 400 cu ProblemDetails, mesajele fiind în `errors`.
 */
export function extractError(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) {
    return UNEXPECTED_MESSAGE;
  }

  if (err.status === 0) {
    return SERVER_UNREACHABLE_MESSAGE;
  }

  const body: unknown = err.error;

  if (typeof body === 'string' && body.trim() !== '') {
    return body;
  }

  if (isValidationProblemDetails(body)) {
    const messages = Object.values(body.errors)
      .flat()
      .filter((message): message is string => typeof message === 'string');
    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  if (err.status === 404) {
    return NOT_FOUND_MESSAGE;
  }

  return GENERIC_SERVER_MESSAGE;
}
