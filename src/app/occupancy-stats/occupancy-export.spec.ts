import { RoomOccupancyStat } from '../models/occupancy.model';
import { buildOccupancyCsv } from './occupancy-export';

describe('buildOccupancyCsv', () => {
  it('builds a header row followed by one row per room, with the rate as a percentage', () => {
    const stats: RoomOccupancyStat[] = [
      {
        resourceId: 1,
        roomName: 'C201',
        building: 'A',
        capacity: 30,
        reservedHours: 18,
        availableHours: 60,
        occupancyRate: 0.3,
      },
    ];

    const csv = buildOccupancyCsv(stats);
    const lines = csv.split('\r\n');

    expect(lines[0]).toBe('Sală,Clădire,Capacitate,Ore rezervate,Ore disponibile,Grad de ocupare');
    expect(lines[1]).toBe('C201,A,30,18,60,30%');
  });

  it('returns just the header for an empty report', () => {
    const csv = buildOccupancyCsv([]);

    expect(csv.split('\r\n').length).toBe(1);
  });
});
