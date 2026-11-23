// Cererile de examen, cu numele sălii și al solicitantului, pentru pagina secretariatului
import { RESERVATION_STATUS } from '../models/enums';
import { ExamRequest } from '../models/exam-request.model';
import { Room } from '../models/room.model';
import { User } from '../models/user.model';
import { roomDisplayName } from '../rooms/room-filters';
import { formatInterval } from './booking-dates';

export interface RequestRow {
  request: ExamRequest;
  roomName: string;
  leaderName: string;
  interval: string;
  isPending: boolean;
}

// Cererile în așteptare sunt primele, apoi cele mai noi
export function buildRequestRows(
  requests: readonly ExamRequest[],
  rooms: readonly Room[],
  users: readonly User[],
): RequestRow[] {
  const roomNames = new Map(rooms.map((room) => [room.resourceId, roomDisplayName(room)]));
  const userNames = new Map(users.map((user) => [user.userId, user.name]));

  return requests
    .map((request) => ({
      request,
      roomName: roomNames.get(request.roomId) ?? `Sala #${request.roomId}`,
      leaderName:
        userNames.get(request.groupLeaderUserId) ?? `Utilizator #${request.groupLeaderUserId}`,
      interval: formatInterval(request.startTime, request.endTime),
      isPending: request.state === RESERVATION_STATUS.PENDING,
    }))
    .sort(
      (a, b) =>
        Number(b.isPending) - Number(a.isPending) ||
        b.request.createdAt.localeCompare(a.request.createdAt),
    );
}

export function filterRequestRows(rows: readonly RequestRow[], onlyPending: boolean): RequestRow[] {
  return onlyPending ? rows.filter((row) => row.isPending) : [...rows];
}
