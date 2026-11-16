// Mesajul de eroare afișat utilizatorului
export function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'A apărut o eroare neașteptată.';
}
