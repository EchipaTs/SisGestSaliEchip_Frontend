// Statisticile de ocupare a sălilor (versiunea 1.0)
//
// Nu există (încă) un endpoint dedicat pentru statistici; serviciul combină datele deja
// expuse de backend (săli și rezervări) și calculează gradul de ocupare în browser.
// Când va exista un endpoint dedicat (ex. GET /statistics/occupancy), doar implementarea
// de mai jos se schimbă - interfața folosită de componentă rămâne aceeași.
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { OccupancyFilter, RoomOccupancyStat } from '../models/occupancy.model';
import { ReservationsService } from './reservations.service';
import { RoomsService } from './rooms.service';
import { computeOccupancy } from '../occupancy-stats/occupancy-calculator';

@Injectable({ providedIn: 'root' })
export class OccupancyStatsService {
  private roomsService = inject(RoomsService);
  private reservationsService = inject(ReservationsService);

  getStatistics(filter: OccupancyFilter): Observable<RoomOccupancyStat[]> {
    return forkJoin({
      rooms: this.roomsService.getAll(),
      reservations: this.reservationsService.search({
        from: `${filter.from}T00:00:00`,
        to: `${filter.to}T23:59:59`,
      }),
    }).pipe(map(({ rooms, reservations }) => computeOccupancy(rooms, reservations, filter)));
  }
}
