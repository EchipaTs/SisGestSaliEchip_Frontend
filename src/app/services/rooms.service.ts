import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateRoomRequest, Room, UpdateRoomRequest } from '../models/room.model';

@Injectable({ providedIn: 'root' })
export class RoomsService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/rooms`;

  getAll(): Observable<Room[]> {
    return this.http.get<Room[]>(this.baseUrl);
  }

  getById(id: number): Observable<Room> {
    return this.http.get<Room>(`${this.baseUrl}/${id}`);
  }

  create(request: CreateRoomRequest): Observable<Room> {
    return this.http.post<Room>(this.baseUrl, request);
  }

  update(id: number, request: UpdateRoomRequest): Observable<Room> {
    return this.http.put<Room>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
