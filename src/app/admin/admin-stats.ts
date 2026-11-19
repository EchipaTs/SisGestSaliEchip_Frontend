// Calculele afișate în panoul de administrare
import { USER_ROLE_VALUES, UserRole } from '../models/enums';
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
