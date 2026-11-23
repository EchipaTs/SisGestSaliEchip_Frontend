import { ExamRequest } from '../models/exam-request.model';
import { Reservation } from '../models/reservation.model';
import { Room } from '../models/room.model';
import { examRequestToRow, reservationToRow, roomNamesById, sortRows } from './booking-rows';

const RESERVATION: Reservation = {
  reservationId: 7,
  resourceId: 3,
  roomName: 'C101',
  userId: 2,
  userName: 'Ion Popescu',
  startTime: '2026-11-20T10:00:00',
  endTime: '2026-11-20T12:00:00',
  type: 'direct',
  status: 'approved',
  reason: 'Laborator',
};

const EXAM_REQUEST: ExamRequest = {
  examRequestId: 4,
  groupLeaderUserId: 5,
  roomId: 3,
  subject: 'Ingineria Programelor',
  groupCode: '3141A',
  studentCount: 28,
  startTime: '2026-12-10T09:00:00',
  endTime: '2026-12-10T11:00:00',
  state: 'rejected',
  comment: ' Sala este ocupată. ',
  createdAt: '2026-11-19T08:00:00',
};

describe('booking rows', () => {
  const now = new Date(2026, 10, 19, 9, 0);

  it('turns a reservation into a row that can be cancelled', () => {
    expect(reservationToRow(RESERVATION, now)).toEqual({
      key: 'reservation-7',
      roomName: 'C101',
      interval: '20.11.2026, 10:00–12:00',
      startTime: '2026-11-20T10:00:00',
      title: 'Laborator',
      typeLabel: 'Rezervare directă',
      status: 'approved',
      note: '',
      cancellableId: 7,
    });
  });

  it('uses the type as title when the reservation has no reason', () => {
    expect(reservationToRow({ ...RESERVATION, reason: '  ' }, now).title).toBe('Rezervare directă');
  });

  it('cancels only approved reservations that have not ended', () => {
    expect(reservationToRow({ ...RESERVATION, status: 'pending' }, now).cancellableId).toBeNull();
    expect(reservationToRow({ ...RESERVATION, status: 'cancelled' }, now).cancellableId).toBeNull();
    expect(
      reservationToRow({ ...RESERVATION, endTime: '2026-11-18T12:00:00' }, now).cancellableId,
    ).toBeNull();
  });

  it('turns an exam request into a row with the comment of the secretariat', () => {
    expect(examRequestToRow(EXAM_REQUEST, 'C101')).toEqual({
      key: 'exam-request-4',
      roomName: 'C101',
      interval: '10.12.2026, 09:00–11:00',
      startTime: '2026-12-10T09:00:00',
      title: 'Ingineria Programelor · grupa 3141A',
      typeLabel: 'Examen',
      status: 'rejected',
      note: 'Sala este ocupată.',
      cancellableId: null,
    });
  });

  it('leaves the note empty when the request has no comment', () => {
    expect(examRequestToRow({ ...EXAM_REQUEST, comment: null }, 'C101').note).toBe('');
  });

  it('sorts the newest interval first without changing the original list', () => {
    const older = reservationToRow(RESERVATION, now);
    const newer = reservationToRow(
      { ...RESERVATION, reservationId: 8, startTime: '2026-11-25T10:00:00' },
      now,
    );
    const rows = [older, newer];

    expect(sortRows(rows).map((row) => row.key)).toEqual(['reservation-8', 'reservation-7']);
    expect(rows[0]).toBe(older);
  });

  it('maps room ids to their names', () => {
    const rooms: Room[] = [
      {
        resourceId: 3,
        capacity: 60,
        building: 'C',
        resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
      },
      { resourceId: 4, capacity: 20, building: 'D', resource: null },
    ];
    const names = roomNamesById(rooms);
    expect(names.get(3)).toBe('C101');
    expect(names.get(4)).toBe('Sala #4');
  });
});
