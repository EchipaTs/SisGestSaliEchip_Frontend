import { SCHEDULE_IMPORT_CSV_HEADER } from '../models/schedule-sync.model';
import { parseScheduleImportCsv } from './schedule-import';

describe('parseScheduleImportCsv', () => {
  it('parses valid rows and ignores the header line', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Ingineria programelor,C201,Luni,10:00,12:00',
    ].join('\n');

    const result = parseScheduleImportCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.entries.length).toBe(1);
    expect(result.entries[0]).toEqual({
      professorName: 'Ion Popescu',
      professorEmail: 'ion.popescu@usv.ro',
      department: 'Calculatoare',
      courseName: 'Ingineria programelor',
      roomName: 'C201',
      dayOfWeek: 'Luni',
      startTime: '10:00',
      endTime: '12:00',
    });
  });

  it('reports a row with the wrong number of columns', () => {
    const csv = [SCHEDULE_IMPORT_CSV_HEADER, 'Ion Popescu,ion.popescu@usv.ro,Calculatoare'].join('\n');

    const result = parseScheduleImportCsv(csv);

    expect(result.entries).toEqual([]);
    expect(result.errors.length).toBe(1);
    expect(result.errors[0].rowNumber).toBe(2);
    expect(result.errors[0].message).toContain('coloane');
  });

  it('reports an invalid email address', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'Ion Popescu,nu-e-email,Calculatoare,Ingineria programelor,C201,Luni,10:00,12:00',
    ].join('\n');

    const result = parseScheduleImportCsv(csv);

    expect(result.entries).toEqual([]);
    expect(result.errors[0].message).toContain('email');
  });

  it('reports an unknown day of week', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Ingineria programelor,C201,Lunin,10:00,12:00',
    ].join('\n');

    const result = parseScheduleImportCsv(csv);

    expect(result.errors[0].message).toContain('Zi a săptămânii');
  });

  it('reports an invalid time range (end before start)', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Ingineria programelor,C201,Luni,14:00,12:00',
    ].join('\n');

    const result = parseScheduleImportCsv(csv);

    expect(result.errors[0].message).toContain('înaintea orei de sfârșit');
  });

  it('detects a duplicate entry (same professor, room, day and start time)', () => {
    const row = 'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Ingineria programelor,C201,Luni,10:00,12:00';
    const csv = [SCHEDULE_IMPORT_CSV_HEADER, row, row].join('\n');

    const result = parseScheduleImportCsv(csv);

    expect(result.entries.length).toBe(1);
    expect(result.errors.length).toBe(1);
    expect(result.errors[0].message).toContain('duplicată');
  });

  it('returns no entries and no errors for an empty file', () => {
    const result = parseScheduleImportCsv('');

    expect(result.entries).toEqual([]);
    expect(result.errors).toEqual([]);
  });
});
