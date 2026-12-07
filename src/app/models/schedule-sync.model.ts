// Modelele pentru sincronizarea orarului cadrelor didactice (import CSV + export .ics)
// Formatul coincide cu contractul expus de backend (Controllers/ScheduleController.cs):
//   - POST /api/schedule/import primește fișierul și validează/salvează totul pe server
//     (import tot-sau-nimic: dacă există fie și o singură eroare, nu se salvează nimic)
//   - GET /api/schedule/ics/teacher/{userId}?semester=... și
//     GET /api/schedule/ics/room/{roomId}?semester=... întorc direct fișierul .ics

// Rezultatul întors de server la import: fie numărul de linii importate, fie erorile găsite
export interface ScheduleImportError {
  line: number;
  message: string;
}

export interface ScheduleImportResult {
  imported: number;
  errors: ScheduleImportError[];
}

// O linie din CSV, folosită DOAR pentru previzualizarea locală înainte de trimitere.
// Validarea care contează (există profesorul/sala, nu se suprapune cu alt orar) se face pe server;
// aici verificăm doar formatul (numărul de coloane, email, zi, interval orar).
export interface ScheduleImportPreviewRow {
  email: string;
  professorName: string | null; // completat local dacă emailul se potrivește cu un cadru didactic cunoscut
  subject: string;
  roomName: string;
  weekDay: number; // 1 = luni ... 7 = duminică
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  semester: string;
}

export interface ScheduleImportPreviewError {
  rowNumber: number;
  rawLine: string;
  message: string;
}

export interface ScheduleImportPreview {
  rows: ScheduleImportPreviewRow[];
  errors: ScheduleImportPreviewError[];
}

// email;disciplina;sala;zi;oraInceput;oraSfarsit;semestru (delimitat cu ";", conform ScheduleService.cs)
export const SCHEDULE_IMPORT_CSV_HEADER = 'email;disciplina;sala;zi;oraInceput;oraSfarsit;semestru';

export const SCHEDULE_IMPORT_COLUMN_COUNT = 7;

// Index 0 nefolosit: zilele sunt numerotate 1 (luni) - 7 (duminică), ca în backend
export const WEEKDAY_NAMES: readonly string[] = [
  '',
  'Luni',
  'Marți',
  'Miercuri',
  'Joi',
  'Vineri',
  'Sâmbătă',
  'Duminică',
];

export interface ScheduleSemesterOption {
  value: string;
  label: string;
}

// Backend-ul (SemesterCalendar.cs) acceptă doar aceste două valori pentru export .ics;
// nu există niciun endpoint care să le expună, așa că sunt fixate și aici.
export const SCHEDULE_SEMESTERS: readonly ScheduleSemesterOption[] = [
  { value: '2026-1', label: 'Semestrul 1 (2026-1)' },
  { value: '2027-2', label: 'Semestrul 2 (2027-2)' },
];
