// Parsarea și validarea fișierului CSV cu orarul cadrelor didactice
import {
  SCHEDULE_IMPORT_COLUMN_COUNT,
  ScheduleImportError,
  ScheduleImportResult,
  ScheduleImportRow,
  WEEKDAY_NAMES,
} from '../models/schedule-sync.model';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function normalizeWeekday(value: string): string | null {
  const match = WEEKDAY_NAMES.find(
    (day) => day.localeCompare(value.trim(), 'ro', { sensitivity: 'base' }) === 0,
  );
  return match ?? null;
}

function parseRow(rawLine: string, rowNumber: number): ScheduleImportRow | ScheduleImportError {
  const columns = rawLine.split(',').map((value) => value.trim());

  if (columns.length !== SCHEDULE_IMPORT_COLUMN_COUNT) {
    return {
      rowNumber,
      rawLine,
      message: `Linia are ${columns.length} coloane în loc de ${SCHEDULE_IMPORT_COLUMN_COUNT}.`,
    };
  }

  const [professorName, professorEmail, department, courseName, roomName, dayRaw, startTime, endTime] =
    columns;

  if (!professorName || !department || !courseName || !roomName) {
    return { rowNumber, rawLine, message: 'Lipsesc câmpuri obligatorii (nume, departament, curs sau sală).' };
  }

  if (!EMAIL_PATTERN.test(professorEmail)) {
    return { rowNumber, rawLine, message: `Adresă de email invalidă: "${professorEmail}".` };
  }

  const dayOfWeek = normalizeWeekday(dayRaw);
  if (dayOfWeek === null) {
    return { rowNumber, rawLine, message: `Zi a săptămânii necunoscută: "${dayRaw}".` };
  }

  if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
    return { rowNumber, rawLine, message: `Interval orar invalid: "${startTime}-${endTime}" (format așteptat HH:mm).` };
  }

  if (startTime >= endTime) {
    return { rowNumber, rawLine, message: `Ora de început (${startTime}) trebuie să fie înaintea orei de sfârșit (${endTime}).` };
  }

  return { professorName, professorEmail, department, courseName, roomName, dayOfWeek, startTime, endTime };
}

function isImportError(value: ScheduleImportRow | ScheduleImportError): value is ScheduleImportError {
  return 'rawLine' in value;
}

function duplicateKey(entry: ScheduleImportRow): string {
  return [entry.professorEmail, entry.roomName, entry.dayOfWeek, entry.startTime].join('|').toLowerCase();
}

// Parsează textul CSV importat; prima linie e tratată ca antet și e ignorată.
// Întoarce separat liniile valide și erorile, ca utilizatorul să poată corecta fișierul și reîncerca.
export function parseScheduleImportCsv(csvText: string): ScheduleImportResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const dataLines = lines.length > 0 ? lines.slice(1) : [];

  const entries: ScheduleImportRow[] = [];
  const errors: ScheduleImportError[] = [];
  const seenKeys = new Set<string>();

  dataLines.forEach((rawLine, index) => {
    const rowNumber = index + 2; // +2: index 0 = prima linie de date, +1 pt antet
    const parsed = parseRow(rawLine, rowNumber);

    if (isImportError(parsed)) {
      errors.push(parsed);
      return;
    }

    const key = duplicateKey(parsed);
    if (seenKeys.has(key)) {
      errors.push({
        rowNumber,
        rawLine,
        message: `Rezervare duplicată pentru ${parsed.professorEmail}, sala ${parsed.roomName}, ${parsed.dayOfWeek} ${parsed.startTime}.`,
      });
      return;
    }
    seenKeys.add(key);
    entries.push(parsed);
  });

  return { entries, errors };
}
