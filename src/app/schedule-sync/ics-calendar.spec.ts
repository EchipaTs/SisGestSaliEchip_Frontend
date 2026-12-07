import { ScheduleImportRow } from '../models/schedule-sync.model';
import { buildIcsCalendarForProfessor } from './ics-calendar';

describe('buildIcsCalendarForProfessor', () => {
  const entries: ScheduleImportRow[] = [
    {
      professorName: 'Ion Popescu',
      professorEmail: 'ion.popescu@usv.ro',
      department: 'Calculatoare',
      courseName: 'Ingineria programelor',
      roomName: 'C201',
      dayOfWeek: 'Luni',
      startTime: '10:00',
      endTime: '12:00',
    },
    {
      professorName: 'Ion Popescu',
      professorEmail: 'ion.popescu@usv.ro',
      department: 'Calculatoare',
      courseName: 'Baze de date',
      roomName: 'C305',
      dayOfWeek: 'Joi',
      startTime: '08:00',
      endTime: '10:00',
    },
    {
      professorName: 'Maria Ionescu',
      professorEmail: 'maria.ionescu@usv.ro',
      department: 'Calculatoare',
      courseName: 'Rețele',
      roomName: 'C101',
      dayOfWeek: 'Marți',
      startTime: '12:00',
      endTime: '14:00',
    },
  ];

  const referenceDate = new Date('2026-12-07T00:00:00'); // luni

  it('wraps the calendar with VCALENDAR header and footer', () => {
    const ics = buildIcsCalendarForProfessor(entries, 'ion.popescu@usv.ro', referenceDate);

    expect(ics.startsWith('BEGIN:VCALENDAR')).toBeTrue();
    expect(ics.trim().endsWith('END:VCALENDAR')).toBeTrue();
  });

  it('includes only the events for the requested professor', () => {
    const ics = buildIcsCalendarForProfessor(entries, 'ion.popescu@usv.ro', referenceDate);

    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(2);
    expect(ics).toContain('Ingineria programelor - C201');
    expect(ics).toContain('Baze de date - C305');
    expect(ics).not.toContain('Rețele');
  });

  it('matches the professor email case-insensitively', () => {
    const ics = buildIcsCalendarForProfessor(entries, 'ION.POPESCU@USV.RO', referenceDate);

    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(2);
  });

  it('sets a weekly recurrence rule for 14 weeks on the correct weekday', () => {
    const ics = buildIcsCalendarForProfessor(entries, 'ion.popescu@usv.ro', referenceDate);

    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=14');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=TH;COUNT=14');
  });

  it('returns an empty calendar (no VEVENT) for an unknown professor', () => {
    const ics = buildIcsCalendarForProfessor(entries, 'necunoscut@usv.ro', referenceDate);

    expect(ics).not.toContain('BEGIN:VEVENT');
  });
});
