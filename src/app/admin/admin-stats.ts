// Calculele afișate în panoul de administrare
import { RESERVATION_STATUS, USER_ROLE_VALUES, UserRole } from '../models/enums';
import { ExamRequest } from '../models/exam-request.model';
import { Room } from '../models/room.model';
import { User } from '../models/user.model';
import { distinctBuildings } from '../rooms/room-filters';

export interface RoleCount {
  role: UserRole;
  count: number;
}

export interface RoomSummary {
  total: number;
  active: number;
  inactive: number;
  buildings: number;
  totalCapacity: number;
}

export interface ExamRequestSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export function countUsersByRole(users: readonly User[]): RoleCount[] {
  return USER_ROLE_VALUES.map((role) => ({
    role,
    count: users.filter((user) => user.role === role).length,
  }));
}

export function summarizeRooms(rooms: readonly Room[]): RoomSummary {
  const active = rooms.filter((room) => room.resource?.isActive === true).length;
  return {
    total: rooms.length,
    active,
    inactive: rooms.length - active,
    buildings: distinctBuildings(rooms).length,
    totalCapacity: rooms.reduce((sum, room) => sum + room.capacity, 0),
  };
}

export function summarizeExamRequests(requests: readonly ExamRequest[]): ExamRequestSummary {
  const count = (state: string): number => requests.filter((r) => r.state === state).length;
  return {
    total: requests.length,
    pending: count(RESERVATION_STATUS.PENDING),
    approved: count(RESERVATION_STATUS.APPROVED),
    rejected: count(RESERVATION_STATUS.REJECTED),
  };
}
