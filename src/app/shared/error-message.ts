// Mesajul de eroare afișat utilizatorului
import { HttpErrorResponse } from '@angular/common/http';

const UNEXPECTED_MESSAGE = 'A apărut o eroare neașteptată.';
const SERVER_UNREACHABLE_MESSAGE = 'Serverul nu răspunde. Verifică dacă backend-ul este pornit.';
const NOT_FOUND_MESSAGE = 'Elementul căutat nu a fost găsit.';
const SERVER_MESSAGE = 'A apărut o eroare la server.';

// Erorile de validare automată ale ASP.NET (ProblemDetails) au mesajele în `errors`
function getValidationMessages(body: unknown): string[] {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return [];
  }
  const errors = body.errors;
  if (typeof errors !== 'object' || errors === null) {
    return [];
  }
  return Object.values(errors)
    .flat()
    .filter((message): message is string => typeof message === 'string');
}

// Backend-ul trimite fie un text simplu (erori de logică), fie ProblemDetails (validare)
function getHttpErrorMessage(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return SERVER_UNREACHABLE_MESSAGE;
  }

  const body: unknown = err.error;
  if (typeof body === 'string' && body.trim() !== '') {
    return body;
  }

  const validationMessages = getValidationMessages(body);
  if (validationMessages.length > 0) {
    return validationMessages.join(' ');
  }

  return err.status === 404 ? NOT_FOUND_MESSAGE : SERVER_MESSAGE;
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    return getHttpErrorMessage(err);
  }
  return err instanceof Error ? err.message : UNEXPECTED_MESSAGE;
}
