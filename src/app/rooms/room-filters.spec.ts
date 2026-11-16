import { Room } from '../models/room.model';
import {
  EMPTY_ROOM_FILTERS,
  distinctBuildings,
  filterRooms,
  roomDisplayName,
} from './room-filters';
import { normalizeText } from '../shared/text';

function room(resourceId: number, name: string | null, building: string, capacity: number): Room {
  return {
    resourceId,
    building,
    capacity,
    resource: name === null ? null : { resourceId, name, description: null, isActive: true },
  };
}

const ROOMS: Room[] = [
  room(1, 'C201', 'C', 40),
  room(2, 'Laborator L3', 'A', 24),
  room(3, 'Amfiteatru Sală Mare', 'B', 200),
  room(4, null, 'C', 30),
];

describe('room filters', () => {
  it('returns all rooms when no filter is set', () => {
    expect(filterRooms(ROOMS, EMPTY_ROOM_FILTERS).length).toBe(4);
  });

  it('searches by code ignoring case and diacritics', () => {
    expect(
      filterRooms(ROOMS, { ...EMPTY_ROOM_FILTERS, search: 'c20' }).map((r) => r.resourceId),
    ).toEqual([1]);
    expect(filterRooms(ROOMS, { ...EMPTY_ROOM_FILTERS, search: 'sala mare' }).length).toBe(1);
  });

  it('filters by building', () => {
    expect(filterRooms(ROOMS, { ...EMPTY_ROOM_FILTERS, building: 'C' }).length).toBe(2);
  });

  it('keeps rooms whose capacity equals the minimum', () => {
    const result = filterRooms(ROOMS, { ...EMPTY_ROOM_FILTERS, minCapacity: 40 });
    expect(result.map((r) => r.resourceId)).toEqual([1, 3]);
  });

  it('combines all filters', () => {
    const result = filterRooms(ROOMS, { search: 'c', building: 'C', minCapacity: 35 });
    expect(result.map((r) => r.resourceId)).toEqual([1]);
  });

  it('handles rooms without a resource', () => {
    expect(roomDisplayName(ROOMS[3])).toBe('Sala #4');
    expect(filterRooms(ROOMS, { ...EMPTY_ROOM_FILTERS, search: '#4' }).length).toBe(1);
  });

  it('lists distinct buildings in order', () => {
    expect(distinctBuildings(ROOMS)).toEqual(['A', 'B', 'C']);
  });

  it('normalizes Romanian text', () => {
    expect(normalizeText('  ȘEF Grupă ')).toBe('sef grupa');
  });
});
