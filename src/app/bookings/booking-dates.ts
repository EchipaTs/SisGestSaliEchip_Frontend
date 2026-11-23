// Funcții pentru date și ore folosite la rezervări
const DAY_NAMES = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

// 2026-11-20, formatul câmpului <input type="date">
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Backend-ul așteaptă ora locală, fără fus orar: 2026-11-20T10:00:00
export function toLocalIsoString(date: Date): string {
  return `${toDateInputValue(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

// Unește valorile din <input type="date"> și <input type="time">; null dacă sunt invalide
export function combineDateAndTime(date: string, time: string): Date | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(time);
  if (dateMatch === null || timeMatch === null) {
    return null;
  }

  const [year, month, day] = dateMatch.slice(1).map(Number);
  const [hours, minutes] = timeMatch.slice(1).map(Number);
  const result = new Date(year, month - 1, day, hours, minutes);

  const isReal =
    result.getFullYear() === year &&
    result.getMonth() === month - 1 &&
    result.getDate() === day &&
    hours < 24 &&
    minutes < 60;
  return isReal ? result : null;
}

export function getIntervalError(start: Date | null, end: Date | null, now: Date): string | null {
  if (start === null || end === null) {
    return 'Alege data și orele.';
  }
  if (end <= start) {
    return 'Ora de sfârșit trebuie să fie după ora de început.';
  }
  if (start < now) {
    return 'Intervalul trebuie să fie în viitor.';
  }
  return null;
}

// Luni 00:00 din săptămâna datei
export function startOfWeek(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateInputValue(a) === toDateInputValue(b);
}

export function formatDate(date: Date): string {
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

export function formatTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDayName(date: Date): string {
  return DAY_NAMES[date.getDay()];
}

// 20.11.2026, 10:00–12:00 sau, dacă intervalul trece peste noapte, cu ambele date
export function formatInterval(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (isSameDay(start, end)) {
    return `${formatDate(start)}, ${formatTime(start)}–${formatTime(end)}`;
  }
  return `${formatDate(start)} ${formatTime(start)} – ${formatDate(end)} ${formatTime(end)}`;
}
