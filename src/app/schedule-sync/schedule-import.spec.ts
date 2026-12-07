import { SCHEDULE_IMPORT_CSV_HEADER } from '../models/schedule-sync.model';
import { previewScheduleImportCsv } from './schedule-import';

describe('previewScheduleImportCsv', () => {
  it('parses valid rows and ignores the header line', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'ion.popescu@usv.ro;Ingineria programelor;C201;1;10:00;12:00;2026-1',
    ].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.errors).toEqual([]);
    expect(result.rows.length).toBe(1);
    expect(result.rows[0]).toEqual({
      email: 'ion.popescu@usv.ro',
      professorName: null,
      subject: 'Ingineria programelor',
      roomName: 'C201',
      weekDay: 1,
      startTime: '10:00',
      endTime: '12:00',
      semester: '2026-1',
    });
  });

  it('reports a row with the wrong number of columns', () => {
    const csv = [SCHEDULE_IMPORT_CSV_HEADER, 'ion.popescu@usv.ro;Calculatoare'].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.rows).toEqual([]);
    expect(result.errors.length).toBe(1);
    expect(result.errors[0].rowNumber).toBe(2);
    expect(result.errors[0].message).toContain('coloane');
  });

  it('reports an invalid email address', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'nu-e-email;Ingineria programelor;C201;1;10:00;12:00;2026-1',
    ].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.rows).toEqual([]);
    expect(result.errors[0].message).toContain('email');
  });

  it('reports a weekday outside the 1-7 range', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'ion.popescu@usv.ro;Ingineria programelor;C201;8;10:00;12:00;2026-1',
    ].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.errors[0].message).toContain('între 1');
  });

  it('reports a non-numeric weekday', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'ion.popescu@usv.ro;Ingineria programelor;C201;luni;10:00;12:00;2026-1',
    ].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.errors[0].message).toContain('între 1');
  });

  it('reports an invalid time range (end before start)', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'ion.popescu@usv.ro;Ingineria programelor;C201;1;14:00;12:00;2026-1',
    ].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.errors[0].message).toContain('trebuie să fie după');
  });

  it('reports a missing semester', () => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'ion.popescu@usv.ro;Ingineria programelor;C201;1;10:00;12:00;',
    ].join('\n');

    const result = previewScheduleImportCsv(csv);

    expect(result.errors[0].message).toContain('Semestrul este obligatoriu');
  });

  it('returns no rows and no errors for an empty file', () => {
    const result = previewScheduleImportCsv('');

    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([]);
  });
});
