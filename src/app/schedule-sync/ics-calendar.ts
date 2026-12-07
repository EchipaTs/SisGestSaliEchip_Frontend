// Generarea fișierului .ics (calendar) pentru orarul unui profesor sau al unei săli,
// pe baza liniilor importate din CSV. Evenimentele sunt recurente săptămânal (RRULE),
// pe durata unui semestru standard de 14 săptămâni.
import { ScheduleImportRow } from '../models/schedule-sync.model';

const WEEKDAY_ICS_CODES: Readonly<Record<string, string>> = {
  Luni: 'MO',
  Marți: 'TU',
  Miercuri: 'WE',
  Joi: 'TH',
  Vineri: 'FR',
  Sâmbătă: 'SA',
  Duminică: 'SU',
};

const SEMESTER_WEEKS = 14;

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

// Prima dată (>= de la) care cade în ziua săptămânii cerută
function nextDateForWeekday(from: Date, targetIsoWeekday: number): Date {
  const date = new Date(from);
  const currentIsoWeekday = date.getDay() === 0 ? 7 : date.getDay();
  const daysToAdd = (targetIsoWeekday - currentIsoWeekday + 7) % 7;
  date.setDate(date.getDate() + daysToAdd);
  return date;
}

const ISO_WEEKDAY: Readonly<Record<string, number>> = {
  Luni: 1,
  Marți: 2,
  Miercuri: 3,
  Joi: 4,
  Vineri: 5,
  Sâmbătă: 6,
  Duminică: 7,
};

function formatDateTime(date: Date, time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(hours)}${pad(minutes)}00`;
}

function escapeIcsText(value: string): string {
  return value.replace(/[,;]/g, (match) => `\\${match}`);
}

function buildEvent(entry: ScheduleImportRow, referenceDate: Date, uidSuffix: number): string {
  const isoWeekday = ISO_WEEKDAY[entry.dayOfWeek];
  const firstOccurrence = nextDateForWeekday(referenceDate, isoWeekday);
  const dtStart = formatDateTime(firstOccurrence, entry.startTime);
  const dtEnd = formatDateTime(firstOccurrence, entry.endTime);
  const weekdayCode = WEEKDAY_ICS_CODES[entry.dayOfWeek];

  return [
    'BEGIN:VEVENT',
    `UID:schedule-sync-${uidSuffix}@sisgestsaliechip`,
    `DTSTAMP:${formatDateTime(referenceDate, '00:00')}Z`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${weekdayCode};COUNT=${SEMESTER_WEEKS}`,
    `SUMMARY:${escapeIcsText(entry.courseName)} - ${escapeIcsText(entry.roomName)}`,
    `DESCRIPTION:${escapeIcsText(entry.professorName)} (${escapeIcsText(entry.department)})`,
    `LOCATION:${escapeIcsText(entry.roomName)}`,
    'END:VEVENT',
  ].join('\r\n');
}

// Construiește un fișier .ics valid cu toate orele unui profesor (identificat după email)
export function buildIcsCalendarForProfessor(
  entries: readonly ScheduleImportRow[],
  professorEmail: string,
  referenceDate: Date = new Date(),
): string {
  const professorEntries = entries.filter(
    (entry) => entry.professorEmail.toLowerCase() === professorEmail.toLowerCase(),
  );

  const events = professorEntries.map((entry, index) => buildEvent(entry, referenceDate, index));

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SisGestSaliEchip//Sincronizare orar//RO',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}
