// Rezervările și cererile aduse la același format, pentru tabelul „Rezervările mele”
import { RESERVATION_STATUS, RESERVATION_TYPE_LABELS, ReservationStatus } from '../models/enums';
import { ExamRequest } from '../models/exam-request.model';
import { Reservation } from '../models/reservation.model';
import { Room } from '../models/room.model';
import { roomDisplayName } from '../rooms/room-filters';
import { formatInterval } from './booking-dates';

export interface BookingRow {
  key: string;
  roomName: string;
  interval: string;
  startTime: string;
  title: string;
  typeLabel: string;
  status: ReservationStatus;
  note: string;
  // Id-ul rezervării care poate fi anulată; null pentru cereri și rezervări care nu se mai anulează
  cancellableId: number | null;
}

export function roomNamesById(rooms: readonly Room[]): Map<number, string> {
  return new Map(rooms.map((room) => [room.resourceId, roomDisplayName(room)]));
}

export function reservationToRow(reservation: Reservation, now: Date): BookingRow {
  const canCancel =
    reservation.status === RESERVATION_STATUS.APPROVED && new Date(reservation.endTime) > now;

  return {
    key: `reservation-${reservation.reservationId}`,
    roomName: reservation.roomName,
    interval: formatInterval(reservation.startTime, reservation.endTime),
    startTime: reservation.startTime,
    title: reservation.reason?.trim() || RESERVATION_TYPE_LABELS[reservation.type],
    typeLabel: RESERVATION_TYPE_LABELS[reservation.type],
    status: reservation.status,
    note: '',
    cancellableId: canCancel ? reservation.reservationId : null,
  };
}

export function examRequestToRow(request: ExamRequest, roomName: string): BookingRow {
  return {
    key: `exam-request-${request.examRequestId}`,
    roomName,
    interval: formatInterval(request.startTime, request.endTime),
    startTime: request.startTime,
    title: `${request.subject} · grupa ${request.groupCode}`,
    typeLabel: RESERVATION_TYPE_LABELS.exam,
    status: request.state,
    note: request.comment?.trim() ?? '',
    cancellableId: null,
  };
}

// Cele mai recente intervale primele
export function sortRows(rows: readonly BookingRow[]): BookingRow[] {
  return [...rows].sort((a, b) => b.startTime.localeCompare(a.startTime));
}
