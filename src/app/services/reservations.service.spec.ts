import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Reservation } from '../models/reservation.model';
import { ReservationsService } from './reservations.service';

describe('ReservationsService', () => {
  const baseUrl = `${environment.apiUrl}/reservations`;
  const reservation: Reservation = {
    reservationId: 7,
    resourceId: 3,
    roomName: 'C101',
    userId: 2,
    userName: 'Ion Popescu',
    startTime: '2026-11-20T10:00:00',
    endTime: '2026-11-20T12:00:00',
    type: 'direct',
    status: 'approved',
    reason: 'Laborator',
  };

  let service: ReservationsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReservationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads reservations with GET /reservations and no filters', () => {
    let result: Reservation[] = [];
    service.search().subscribe((reservations) => (result = reservations));

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('GET');
    expect(request.request.params.keys()).toEqual([]);
    request.flush([reservation]);

    expect(result).toEqual([reservation]);
  });

  it('sends only the filters that were given', () => {
    service
      .search({ roomId: 3, status: 'approved', from: '2026-11-16T00:00:00', to: undefined })
      .subscribe();

    const request = http.expectOne((req) => req.url === baseUrl);
    expect(request.request.params.get('roomId')).toBe('3');
    expect(request.request.params.get('status')).toBe('approved');
    expect(request.request.params.get('from')).toBe('2026-11-16T00:00:00');
    expect(request.request.params.has('to')).toBeFalse();
    expect(request.request.params.has('userId')).toBeFalse();
    request.flush([]);
  });

  it('loads one reservation with GET /reservations/{id}', () => {
    let result: Reservation | undefined;
    service.getById(7).subscribe((value) => (result = value));

    const request = http.expectOne(`${baseUrl}/7`);
    expect(request.request.method).toBe('GET');
    request.flush(reservation);

    expect(result).toEqual(reservation);
  });

  it('creates a reservation with POST /reservations', () => {
    const body = {
      resourceId: 3,
      userId: 2,
      startTime: '2026-11-20T10:00:00',
      endTime: '2026-11-20T12:00:00',
      reason: 'Laborator',
    };
    let result: Reservation | undefined;
    service.create(body).subscribe((value) => (result = value));

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush(reservation);

    expect(result).toEqual(reservation);
  });

  it('cancels a reservation with POST /reservations/{id}/cancel', () => {
    let done = false;
    service.cancel(7).subscribe(() => (done = true));

    const request = http.expectOne(`${baseUrl}/7/cancel`);
    expect(request.request.method).toBe('POST');
    request.flush(null);

    expect(done).toBeTrue();
  });
});
