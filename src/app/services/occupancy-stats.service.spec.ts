import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Reservation } from '../models/reservation.model';
import { Room } from '../models/room.model';
import { OccupancyStatsService } from './occupancy-stats.service';

describe('OccupancyStatsService', () => {
  let service: OccupancyStatsService;
  let http: HttpTestingController;

  const room: Room = {
    resourceId: 1,
    capacity: 30,
    building: 'A',
    resource: { resourceId: 1, name: 'C201', isActive: true },
  };

  const reservation: Reservation = {
    reservationId: 1,
    resourceId: 1,
    roomName: 'C201',
    userId: 1,
    userName: 'Ion Popescu',
    startTime: '2026-12-07T10:00:00',
    endTime: '2026-12-07T12:00:00',
    type: 'direct',
    status: 'approved',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OccupancyStatsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('combines rooms and reservations into occupancy statistics', (done) => {
    const filter = { building: '', minCapacity: 0, from: '2026-12-07', to: '2026-12-11' };

    service.getStatistics(filter).subscribe((stats) => {
      expect(stats.length).toBe(1);
      expect(stats[0].resourceId).toBe(1);
      expect(stats[0].reservedHours).toBe(2);
      done();
    });

    const roomsRequest = http.expectOne(`${environment.apiUrl}/rooms`);
    roomsRequest.flush([room]);

    const reservationsRequest = http.expectOne(
      (req) => req.url === `${environment.apiUrl}/reservations`,
    );
    expect(reservationsRequest.request.params.get('from')).toBe('2026-12-07T00:00:00');
    expect(reservationsRequest.request.params.get('to')).toBe('2026-12-11T23:59:59');
    reservationsRequest.flush([reservation]);
  });
});
