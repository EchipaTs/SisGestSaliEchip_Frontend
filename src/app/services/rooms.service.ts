// Serviciul pentru săli (date locale)
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { MOCK_ROOMS } from '../data/mock-data';
import { CreateRoomRequest, Room, UpdateRoomRequest } from '../models/room.model';

@Injectable({ providedIn: 'root' })
export class RoomsService {
  private rooms: Room[] = MOCK_ROOMS.map((room) => ({ ...room }));

  getAll(): Observable<Room[]> {
    return of([...this.rooms]);
  }

  getById(id: number): Observable<Room> {
    const room = this.rooms.find((item) => item.resourceId === id);
    return room ? of(room) : throwError(() => new Error('Sala nu a fost găsită.'));
  }

  create(request: CreateRoomRequest): Observable<Room> {
    const nameExists = this.rooms.some(
      (room) => room.resource?.name.toLowerCase() === request.resource.name.toLowerCase(),
    );
    if (nameExists) {
      return throwError(() => new Error('Există deja o sală cu acest nume.'));
    }

    const id = Math.max(0, ...this.rooms.map((room) => room.resourceId)) + 1;
    const room: Room = {
      resourceId: id,
      capacity: request.capacity,
      building: request.building,
      resource: {
        resourceId: id,
        name: request.resource.name,
        description: request.resource.description ?? null,
        isActive: true,
      },
    };
    this.rooms.push(room);
    return of(room);
  }

  update(id: number, request: UpdateRoomRequest): Observable<Room> {
    const index = this.rooms.findIndex((room) => room.resourceId === id);
    if (index === -1) {
      return throwError(() => new Error('Sala nu a fost găsită.'));
    }
    const updated: Room = {
      ...this.rooms[index],
      capacity: request.capacity,
      building: request.building,
    };
    this.rooms[index] = updated;
    return of(updated);
  }

  delete(id: number): Observable<void> {
    this.rooms = this.rooms.filter((room) => room.resourceId !== id);
    return of(undefined);
  }
}
