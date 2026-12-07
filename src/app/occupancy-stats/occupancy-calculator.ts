// Calculul gradului de ocupare al sălilor, pe baza rezervărilor existente.
// Funcții pure, ca să poată fi testate independent de servicii/HTTP.
import { OccupancyFilter, RoomOccupancyStat } from '../models/occupancy.model';
import { ReservationStatus } from '../models/enums';
import { Reservation } from '../models/reservation.model';
import { Room } from '../models/room.model';

// Doar rezervările confirmate contează drept "ocupare" efectivă a sălii
const COUNTED_STATUSES: readonly ReservationStatus[] = ['approved', 'finalized'];

// Interval orar considerat disponibil într-o zi lucrătoare (08:00 - 20:00)
export const AVAILABLE_HOURS_PER_WORKDAY = 12;

export function countWorkdays(from: Date, to: Date): number {
  let count = 0;
  const current = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());

  while (current.getTime() <= end.getTime()) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      count += 1;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

function reservationHours(reservation: Reservation): number {
  const start = new Date(reservation.startTime).getTime();
  const end = new Date(reservation.endTime).getTime();
  return Math.max(0, (end - start) / (1000 * 60 * 60));
}

function matchesFilter(room: Room, filter: OccupancyFilter): boolean {
  return (
    (filter.building === '' || room.building === filter.building) &&
    room.capacity >= filter.minCapacity
  );
}

// Calculează statisticile de ocupare pentru fiecare sală care trece de filtru,
// pe baza rezervărilor confirmate din intervalul [filter.from, filter.to].
// Sortează descrescător după gradul de ocupare.
export function computeOccupancy(
  rooms: readonly Room[],
  reservations: readonly Reservation[],
  filter: OccupancyFilter,
): RoomOccupancyStat[] {
  const fromDate = new Date(`${filter.from}T00:00:00`);
  const toDate = new Date(`${filter.to}T00:00:00`);
  const availableHours = Math.max(0, countWorkdays(fromDate, toDate)) * AVAILABLE_HOURS_PER_WORKDAY;

  return rooms
    .filter((room) => matchesFilter(room, filter))
    .map((room) => {
      const reservedHours = reservations
        .filter(
          (reservation) =>
            reservation.resourceId === room.resourceId &&
            COUNTED_STATUSES.includes(reservation.status),
        )
        .reduce((sum, reservation) => sum + reservationHours(reservation), 0);

      return {
        resourceId: room.resourceId,
        roomName: room.resource?.name ?? `Sala ${room.resourceId}`,
        building: room.building,
        capacity: room.capacity,
        reservedHours: Math.round(reservedHours * 100) / 100,
        availableHours,
        occupancyRate: availableHours > 0 ? reservedHours / availableHours : 0,
      };
    })
    .sort((a, b) => b.occupancyRate - a.occupancyRate);
}
