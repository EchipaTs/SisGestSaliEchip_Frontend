import {
  addDays,
  combineDateAndTime,
  formatDate,
  formatDayName,
  formatInterval,
  formatTime,
  getIntervalError,
  isSameDay,
  startOfWeek,
  toDateInputValue,
  toLocalIsoString,
} from './booking-dates';

describe('booking dates', () => {
  it('writes dates in the formats used by the form and by the backend', () => {
    const date = new Date(2026, 10, 5, 9, 7);
    expect(toDateInputValue(date)).toBe('2026-11-05');
    expect(toLocalIsoString(date)).toBe('2026-11-05T09:07:00');
    expect(formatDate(date)).toBe('05.11.2026');
    expect(formatTime(date)).toBe('09:07');
  });

  it('combines a date and a time from the form inputs', () => {
    expect(combineDateAndTime('2026-11-20', '10:30')).toEqual(new Date(2026, 10, 20, 10, 30));
  });

  it('rejects empty, malformed and impossible values', () => {
    expect(combineDateAndTime('', '10:30')).toBeNull();
    expect(combineDateAndTime('2026-11-20', '')).toBeNull();
    expect(combineDateAndTime('20.11.2026', '10:30')).toBeNull();
    expect(combineDateAndTime('2026-02-30', '10:30')).toBeNull();
    expect(combineDateAndTime('2026-11-20', '24:00')).toBeNull();
    expect(combineDateAndTime('2026-11-20', '10:75')).toBeNull();
  });

  describe('getIntervalError', () => {
    const now = new Date(2026, 10, 19, 12, 0);

    it('asks for the missing date or hours', () => {
      expect(getIntervalError(null, new Date(2026, 10, 20, 10), now)).toBe('Alege data și orele.');
      expect(getIntervalError(new Date(2026, 10, 20, 10), null, now)).toBe('Alege data și orele.');
    });

    it('requires the end to be after the start', () => {
      const start = new Date(2026, 10, 20, 10);
      expect(getIntervalError(start, start, now)).toContain('Ora de sfârșit');
      expect(getIntervalError(start, new Date(2026, 10, 20, 9), now)).toContain('Ora de sfârșit');
    });

    it('requires the interval to be in the future', () => {
      expect(getIntervalError(new Date(2026, 10, 19, 8), new Date(2026, 10, 19, 10), now)).toBe(
        'Intervalul trebuie să fie în viitor.',
      );
    });

    it('accepts a valid future interval', () => {
      expect(
        getIntervalError(new Date(2026, 10, 20, 10), new Date(2026, 10, 20, 12), now),
      ).toBeNull();
    });
  });

  it('starts the week on Monday, also for Sunday', () => {
    expect(toDateInputValue(startOfWeek(new Date(2026, 10, 19, 15)))).toBe('2026-11-16');
    expect(toDateInputValue(startOfWeek(new Date(2026, 10, 16)))).toBe('2026-11-16');
    expect(toDateInputValue(startOfWeek(new Date(2026, 10, 22)))).toBe('2026-11-16');
  });

  it('adds days across months and compares days', () => {
    expect(toDateInputValue(addDays(new Date(2026, 10, 29), 3))).toBe('2026-12-02');
    expect(toDateInputValue(addDays(new Date(2026, 10, 1), -1))).toBe('2026-10-31');
    expect(isSameDay(new Date(2026, 10, 19, 1), new Date(2026, 10, 19, 23))).toBeTrue();
    expect(isSameDay(new Date(2026, 10, 19), new Date(2026, 10, 20))).toBeFalse();
  });

  it('names the days of the week in Romanian', () => {
    expect(formatDayName(new Date(2026, 10, 16))).toBe('Luni');
    expect(formatDayName(new Date(2026, 10, 22))).toBe('Duminică');
  });

  it('formats an interval, with both dates when it passes midnight', () => {
    expect(formatInterval('2026-11-20T10:00:00', '2026-11-20T12:30:00')).toBe(
      '20.11.2026, 10:00–12:30',
    );
    expect(formatInterval('2026-11-20T22:00:00', '2026-11-21T01:00:00')).toBe(
      '20.11.2026 22:00 – 21.11.2026 01:00',
    );
  });
});
