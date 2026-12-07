// Previzualizare locală a fișierului CSV cu orarul, înainte de trimiterea lui către server.
// Verificăm doar formatul (coloane, email, zi, interval orar) - validarea care contează
// (profesorul și sala există, nu există suprapuneri) se face pe server la import.
import {
  SCHEDULE_IMPORT_COLUMN_COUNT,
  ScheduleImportPreview,
  ScheduleImportPreviewError,
  ScheduleImportPreviewRow,
} from '../models/schedule-sync.model';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseRow(
  rawLine: string,
  rowNumber: number,
): ScheduleImportPreviewRow | ScheduleImportPreviewError {
  const columns = rawLine.split(';').map((value) => value.trim());

  if (columns.length !== SCHEDULE_IMPORT_COLUMN_COUNT) {
    return {
      rowNumber,
      rawLine,
      message: `Linia are ${columns.length} coloane în loc de ${SCHEDULE_IMPORT_COLUMN_COUNT}.`,
    };
  }

  const [email, subject, roomName, dayRaw, startTime, endTime, semester] = columns;

  if (!EMAIL_PATTERN.test(email)) {
    return { rowNumber, rawLine, message: `Adresă de email invalidă: "${email}".` };
  }

  if (!subject || !roomName) {
    return { rowNumber, rawLine, message: 'Lipsesc câmpuri obligatorii (disciplina sau sala).' };
  }

  const weekDay = Number.parseInt(dayRaw, 10);
  if (!Number.isInteger(weekDay) || weekDay < 1 || weekDay > 7 || !/^\d+$/.test(dayRaw)) {
    return {
      rowNumber,
      rawLine,
      message: `Ziua trebuie să fie un număr între 1 (luni) și 7 (duminică), nu "${dayRaw}".`,
    };
  }

  if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
    return {
      rowNumber,
      rawLine,
      message: `Interval orar invalid: "${startTime}-${endTime}" (format așteptat HH:mm).`,
    };
  }

  if (startTime >= endTime) {
    return {
      rowNumber,
      rawLine,
      message: `Ora de sfârșit (${endTime}) trebuie să fie după ora de început (${startTime}).`,
    };
  }

  if (!semester) {
    return { rowNumber, rawLine, message: 'Semestrul este obligatoriu.' };
  }

  return {
    email: email.toLowerCase(),
    professorName: null,
    subject,
    roomName,
    weekDay,
    startTime,
    endTime,
    semester,
  };
}

function isPreviewError(
  value: ScheduleImportPreviewRow | ScheduleImportPreviewError,
): value is ScheduleImportPreviewError {
  return 'rawLine' in value;
}

// Parsează textul CSV pentru previzualizare; prima linie e tratată ca antet și e ignorată.
// Nu verifică suprapuneri sau duplicate - acelea sunt responsabilitatea serverului la import.
export function previewScheduleImportCsv(csvText: string): ScheduleImportPreview {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const dataLines = lines.length > 0 ? lines.slice(1) : [];

  const rows: ScheduleImportPreviewRow[] = [];
  const errors: ScheduleImportPreviewError[] = [];

  dataLines.forEach((rawLine, index) => {
    const rowNumber = index + 2; // +2: index 0 = prima linie de date, +1 pt antet
    const parsed = parseRow(rawLine, rowNumber);

    if (isPreviewError(parsed)) {
      errors.push(parsed);
      return;
    }

    rows.push(parsed);
  });

  return { rows, errors };
}
