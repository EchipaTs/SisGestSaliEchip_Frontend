// Construiește conținutul CSV (deschis direct în Excel) al raportului de ocupare
import { RoomOccupancyStat } from '../models/occupancy.model';

const HEADER = ['Sală', 'Clădire', 'Capacitate', 'Ore rezervate', 'Ore disponibile', 'Grad de ocupare'];

export function formatPercent(rate: number): string {
  return `${Math.round(rate * 1000) / 10}%`;
}

export function buildOccupancyCsv(stats: readonly RoomOccupancyStat[]): string {
  const rows = stats.map((stat) =>
    [
      stat.roomName,
      stat.building,
      stat.capacity,
      stat.reservedHours,
      stat.availableHours,
      formatPercent(stat.occupancyRate),
    ].join(','),
  );

  return [HEADER.join(','), ...rows].join('\r\n');
}
