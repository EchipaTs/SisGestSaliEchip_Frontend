import { Room } from '../models/room.model';

export interface RoomFilters {
  /** Text căutat în codul/denumirea sălii. */
  search: string;
  /** Clădirea (corpul) selectată; șirul gol înseamnă toate clădirile. */
  building: string;
  /** Capacitatea minimă (numărul de locuri). */
  minCapacity: number;
}

export const EMPTY_ROOM_FILTERS: Readonly<RoomFilters> = {
  search: '',
  building: '',
  minCapacity: 0,
};

/** Elimină diacriticele și majusculele, ca „Sală” și „sala” să fie găsite la fel. */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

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

/** Lista clădirilor distincte, sortată, pentru dropdown-ul de filtrare. */
export function distinctBuildings(rooms: readonly Room[]): string[] {
  return [...new Set(rooms.map((room) => room.building).filter((b) => b.trim() !== ''))].sort(
    (a, b) => a.localeCompare(b, 'ro'),
  );
}
