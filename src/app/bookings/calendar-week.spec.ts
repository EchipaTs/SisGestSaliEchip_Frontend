import { Reservation } from '../models/reservation.model';
import { toDateInputValue } from './booking-dates';
import { buildWeek, isOccupying } from './calendar-week';

function reservation(overrides: Partial<Reservation>): Reservation {
  return {
    reservationId: 1,
    resourceId: 3,
    roomName: 'C101',
    userId: 2,
    userName: 'Ion Popescu',
    startTime: '2026-11-18T10:00:00',
    endTime: '2026-11-18T12:00:00',
    type: 'direct',
    status: 'approved',
    reason: 'Laborator',
    ...overrides,
  };
}

describe('calendar week', () => {
  const monday = new Date(2026, 10, 16);

  it('builds seven days starting on the given Monday', () => {
    const days = buildWeek(monday, []);
    expect(days.length).toBe(7);
    expect(toDateInputValue(days[0].date)).toBe('2026-11-16');
    expect(toDateInputValue(days[6].date)).toBe('2026-11-22');
  });

  it('puts a reservation on its day with the time and the reason', () => {
    const days = buildWeek(monday, [reservation({})]);
    const wednesday = days[2];
    expect(wednesday.entries.length).toBe(1);
    expect(wednesday.entries[0]).toEqual({
      reservationId: 1,
      timeLabel: '10:00–12:00',
      title: 'Ion Popescu',
      detail: 'Laborator',
      type: 'direct',
    });
    expect(days.filter((day) => day.entries.length > 0).length).toBe(1);
  });

  it('shows the type when there is no reason', () => {
    const days = buildWeek(monday, [reservation({ reason: null, type: 'exam' })]);
    expect(days[2].entries[0].detail).toBe('Examen');
  });

  it('sorts the entries of a day by start time', () => {
    const days = buildWeek(monday, [
      reservation({
        reservationId: 2,
        startTime: '2026-11-18T14:00:00',
        endTime: '2026-11-18T15:00:00',
      }),
      reservation({ reservationId: 1 }),
    ]);
    expect(days[2].entries.map((entry) => entry.reservationId)).toEqual([1, 2]);
  });

  it('splits a reservation that passes midnight over both days', () => {
    const days = buildWeek(monday, [
      reservation({ startTime: '2026-11-18T22:00:00', endTime: '2026-11-19T01:00:00' }),
    ]);
    expect(days[2].entries[0].timeLabel).toBe('22:00–24:00');
    expect(days[3].entries[0].timeLabel).toBe('00:00–01:00');
  });

  it('ignores reservations outside the week', () => {
    const days = buildWeek(monday, [
      reservation({ startTime: '2026-11-23T10:00:00', endTime: '2026-11-23T12:00:00' }),
      reservation({ startTime: '2026-11-15T10:00:00', endTime: '2026-11-15T12:00:00' }),
    ]);
    expect(days.every((day) => day.entries.length === 0)).toBeTrue();
  });

  it('shows only the reservations that occupy the room', () => {
    expect(isOccupying(reservation({ status: 'approved' }))).toBeTrue();
    expect(isOccupying(reservation({ status: 'finalized' }))).toBeTrue();
    expect(isOccupying(reservation({ status: 'pending' }))).toBeFalse();
    expect(isOccupying(reservation({ status: 'cancelled' }))).toBeFalse();
    expect(isOccupying(reservation({ status: 'rejected' }))).toBeFalse();
    expect(isOccupying(reservation({ status: 'overwritten' }))).toBeFalse();

    const days = buildWeek(monday, [reservation({ status: 'cancelled' })]);
    expect(days[2].entries).toEqual([]);
  });
});
