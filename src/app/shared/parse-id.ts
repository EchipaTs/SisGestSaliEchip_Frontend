// Id-ul din adresa paginii: număr întreg pozitiv sau null
export function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}
