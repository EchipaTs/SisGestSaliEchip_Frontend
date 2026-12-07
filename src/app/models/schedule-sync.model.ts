// Modelele pentru sincronizarea cadrelor didactice și a orarului (import CSV + export .ics)

// O linie validă din fișierul importat: un curs ținut de un profesor, într-o sală, într-un interval orar
export interface ScheduleImportRow {
  professorName: string;
  professorEmail: string;
  department: string;
  courseName: string;
  roomName: string;
  dayOfWeek: string;
  startTime: string; // format HH:mm
  endTime: string; // format HH:mm
}

// O eroare de validare găsită la o anumită linie din fișier
export interface ScheduleImportError {
  rowNumber: number;
  rawLine: string;
  message: string;
}

export interface ScheduleImportResult {
  entries: ScheduleImportRow[];
  errors: ScheduleImportError[];
}

export const SCHEDULE_IMPORT_CSV_HEADER =
  'nume,email,departament,curs,sala,zi,oraInceput,oraSfarsit';

export const SCHEDULE_IMPORT_COLUMN_COUNT = 8;

export const WEEKDAY_NAMES = [
  'Luni',
  'Marți',
  'Miercuri',
  'Joi',
  'Vineri',
  'Sâmbătă',
  'Duminică',
] as const;
