import { TestBed } from '@angular/core/testing';
import { Room } from '../models/room.model';
import { RoomsService } from './rooms.service';

describe('RoomsService', () => {
  let service: RoomsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RoomsService);
  });

  function allRooms(): Room[] {
    let rooms: Room[] = [];
    service.getAll().subscribe((result) => (rooms = result));
    return rooms;
  }

  it('creates a room with a new id and lists it', () => {
    const before = allRooms().length;
    let created: Room | undefined;
    service
      .create({ capacity: 35, building: 'D', resource: { name: 'D105' } })
      .subscribe((room) => (created = room));

    expect(created?.resource?.name).toBe('D105');
    expect(allRooms().length).toBe(before + 1);
  });

  it('rejects a duplicate room name', () => {
    let error = '';
    service
      .create({ capacity: 10, building: 'C', resource: { name: 'c101' } })
      .subscribe({ error: (err: Error) => (error = err.message) });

    expect(error).toBe('Există deja o sală cu acest nume.');
  });

  it('updates only the capacity and the building', () => {
    const room = allRooms()[0];
    let updated: Room | undefined;
    service
      .update(room.resourceId, {
        resourceId: room.resourceId,
        capacity: 99,
        building: 'Z',
        resource: { ...room.resource!, name: 'Alt nume' },
      })
      .subscribe((result) => (updated = result));

    expect(updated?.capacity).toBe(99);
    expect(updated?.building).toBe('Z');
    expect(updated?.resource?.name).toBe(room.resource?.name);
  });

  it('reports a missing room', () => {
    let error = '';
    service.getById(999).subscribe({ error: (err: Error) => (error = err.message) });
    expect(error).toBe('Sala nu a fost găsită.');
  });

  it('deletes a room', () => {
    const room = allRooms()[0];
    service.delete(room.resourceId).subscribe();
    expect(allRooms().some((item) => item.resourceId === room.resourceId)).toBeFalse();
  });
});
