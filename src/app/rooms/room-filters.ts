// Filtrarea sălilor după cod, clădire și capacitate
import { Room } from '../models/room.model';
import { normalizeText } from '../shared/text';

export interface RoomFilters {
  search: string;
  building: string;
  minCapacity: number;
}

export const EMPTY_ROOM_FILTERS: Readonly<RoomFilters> = {
  search: '',
  building: '',
  minCapacity: 0,
};

export function roomDisplayName(room: Room): string {
  return room.resource?.name ?? `Sala #${room.resourceId}`;
}

export function filterRooms(rooms: readonly Room[], filters: RoomFilters): Room[] {
  const search = normalizeText(filters.search);
  return rooms.filter(
    (room) =>
      (search === '' || normalizeText(roomDisplayName(room)).includes(search)) &&
      (filters.building === '' || room.building === filters.building) &&
      room.capacity >= filters.minCapacity,
  );
}

export function distinctBuildings(rooms: readonly Room[]): string[] {
  return [...new Set(rooms.map((room) => room.building).filter((b) => b.trim() !== ''))].sort(
    (a, b) => a.localeCompare(b, 'ro'),
  );
}
