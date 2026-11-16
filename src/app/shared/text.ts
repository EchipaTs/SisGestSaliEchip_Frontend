/** Elimină diacriticele și majusculele, ca „Sală” și „sala” să fie găsite la fel. */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
