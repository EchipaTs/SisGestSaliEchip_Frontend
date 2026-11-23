// Pregătește rezervările pentru vizualizarea pe săptămână a calendarului unei săli
import { RESERVATION_STATUS, RESERVATION_TYPE_LABELS, ReservationType } from '../models/enums';
import { Reservation } from '../models/reservation.model';
import { addDays, formatTime } from './booking-dates';

export interface CalendarEntry {
  reservationId: number;
  timeLabel: string;
  title: string;
  detail: string;
  type: ReservationType;
}

export interface CalendarDay {
  date: Date;
  entries: CalendarEntry[];
}

const DAYS_IN_WEEK = 7;

// Doar rezervările aprobate (și cele deja încheiate) ocupă sala
export function isOccupying(reservation: Reservation): boolean {
  return (
    reservation.status === RESERVATION_STATUS.APPROVED ||
    reservation.status === RESERVATION_STATUS.FINALIZED
  );
}

export function buildWeek(weekStart: Date, reservations: readonly Reservation[]): CalendarDay[] {
  const occupying = reservations
    .filter(isOccupying)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const date = addDays(weekStart, index);
    const nextDay = addDays(date, 1);
    const entries = occupying
      .filter((r) => new Date(r.startTime) < nextDay && new Date(r.endTime) > date)
      .map((r) => toEntry(r, date, nextDay));
    return { date, entries };
  });
}

// Rezervarea care trece peste miezul nopții apare în fiecare zi, doar cu ora din ziua respectivă
function toEntry(reservation: Reservation, dayStart: Date, dayEnd: Date): CalendarEntry {
  const start = new Date(reservation.startTime);
  const end = new Date(reservation.endTime);
  const from = start > dayStart ? formatTime(start) : '00:00';
  const to = end < dayEnd ? formatTime(end) : '24:00';

  return {
    reservationId: reservation.reservationId,
    timeLabel: `${from}–${to}`,
    title: reservation.userName,
    detail: reservation.reason?.trim() || RESERVATION_TYPE_LABELS[reservation.type],
    type: reservation.type,
  };
}
