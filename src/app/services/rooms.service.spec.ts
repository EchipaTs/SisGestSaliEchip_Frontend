import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Room } from '../models/room.model';
import { RoomsService } from './rooms.service';

describe('RoomsService', () => {
  const baseUrl = `${environment.apiUrl}/rooms`;
  const room: Room = {
    resourceId: 3,
    capacity: 40,
    building: 'C',
    resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
  };

  let service: RoomsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RoomsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads all rooms with GET /rooms', () => {
    let result: Room[] = [];
    service.getAll().subscribe((rooms) => (result = rooms));

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('GET');
    request.flush([room]);

    expect(result).toEqual([room]);
  });

  it('loads one room with GET /rooms/{id}', () => {
    let result: Room | undefined;
    service.getById(3).subscribe((value) => (result = value));

    const request = http.expectOne(`${baseUrl}/3`);
    expect(request.request.method).toBe('GET');
    request.flush(room);

    expect(result).toEqual(room);
  });

  it('creates a room with POST /rooms', () => {
    const body = { capacity: 35, building: 'D', resource: { name: 'D105' } };
    service.create(body).subscribe();

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush(room);
  });

  it('updates a room with PUT /rooms/{id}', () => {
    const body = {
      resourceId: 3,
      capacity: 99,
      building: 'Z',
      resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
    };
    service.update(3, body).subscribe();

    const request = http.expectOne(`${baseUrl}/3`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    request.flush({ ...room, capacity: 99, building: 'Z' });
  });

  it('deletes a room with DELETE /rooms/{id}', () => {
    service.delete(3).subscribe();

    const request = http.expectOne(`${baseUrl}/3`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });

  it('passes the backend error on to the caller', () => {
    let status = 0;
    service.getById(999).subscribe({ error: (err: { status: number }) => (status = err.status) });

    http
      .expectOne(`${baseUrl}/999`)
      .flush('Sala nu există.', { status: 404, statusText: 'Not Found' });

    expect(status).toBe(404);
  });
});
