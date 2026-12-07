import { Reservation } from '../models/reservation.model';
import { Room } from '../models/room.model';
import { computeOccupancy, countWorkdays } from './occupancy-calculator';

describe('countWorkdays', () => {
  it('counts Monday to Friday of a single full week as 5 workdays', () => {
    // 2026-12-07 este luni, 2026-12-13 este duminică
    expect(countWorkdays(new Date('2026-12-07'), new Date('2026-12-13'))).toBe(5);
  });

  it('counts a single workday as 1', () => {
    expect(countWorkdays(new Date('2026-12-09'), new Date('2026-12-09'))).toBe(1);
  });

  it('counts a weekend-only range as 0', () => {
    expect(countWorkdays(new Date('2026-12-12'), new Date('2026-12-13'))).toBe(0);
  });
});

describe('computeOccupancy', () => {
  const rooms: Room[] = [
    {
      resourceId: 1,
      capacity: 30,
      building: 'A',
      resource: { resourceId: 1, name: 'C201', isActive: true },
    },
    {
      resourceId: 2,
      capacity: 100,
      building: 'B',
      resource: { resourceId: 2, name: 'Amfiteatru 1', isActive: true },
    },
  ];

  function reservation(overrides: Partial<Reservation>): Reservation {
    return {
      reservationId: 1,
      resourceId: 1,
      roomName: 'C201',
      userId: 1,
      userName: 'Ion Popescu',
      startTime: '2026-12-07T10:00:00',
      endTime: '2026-12-07T12:00:00',
      type: 'direct',
      status: 'approved',
      ...overrides,
    };
  }

  const filter = { building: '', minCapacity: 0, from: '2026-12-07', to: '2026-12-11' }; // luni-vineri, 5 zile

  it('sums reserved hours only for approved/finalized reservations of that room', () => {
    const reservations: Reservation[] = [
      reservation({ resourceId: 1, startTime: '2026-12-07T10:00:00', endTime: '2026-12-07T12:00:00', status: 'approved' }),
      reservation({ resourceId: 1, startTime: '2026-12-08T10:00:00', endTime: '2026-12-08T13:00:00', status: 'finalized' }),
      reservation({ resourceId: 1, startTime: '2026-12-09T10:00:00', endTime: '2026-12-09T13:00:00', status: 'cancelled' }),
      reservation({ resourceId: 2, startTime: '2026-12-07T10:00:00', endTime: '2026-12-07T11:00:00', status: 'approved' }),
    ];

    const stats = computeOccupancy(rooms, reservations, filter);
    const room1 = stats.find((stat) => stat.resourceId === 1);

    expect(room1?.reservedHours).toBe(5); // 2h + 3h, cancelled exclusă
    expect(room1?.availableHours).toBe(60); // 5 zile lucrătoare * 12h
    expect(room1?.occupancyRate).toBeCloseTo(5 / 60, 5);
  });

  it('filters rooms by building', () => {
    const stats = computeOccupancy(rooms, [], { ...filter, building: 'B' });

    expect(stats.length).toBe(1);
    expect(stats[0].building).toBe('B');
  });

  it('filters rooms by minimum capacity', () => {
    const stats = computeOccupancy(rooms, [], { ...filter, minCapacity: 50 });

    expect(stats.length).toBe(1);
    expect(stats[0].resourceId).toBe(2);
  });

  it('sorts rooms by occupancy rate, descending', () => {
    const reservations: Reservation[] = [
      reservation({ resourceId: 1, startTime: '2026-12-07T08:00:00', endTime: '2026-12-07T10:00:00' }),
      reservation({ resourceId: 2, startTime: '2026-12-07T08:00:00', endTime: '2026-12-07T20:00:00' }),
    ];

    const stats = computeOccupancy(rooms, reservations, filter);

    expect(stats[0].resourceId).toBe(2);
    expect(stats[1].resourceId).toBe(1);
  });

  it('returns a zero occupancy rate when the interval has no workdays', () => {
    const stats = computeOccupancy(rooms, [], { ...filter, from: '2026-12-12', to: '2026-12-13' });

    expect(stats.every((stat) => stat.occupancyRate === 0)).toBeTrue();
    expect(stats.every((stat) => stat.availableHours === 0)).toBeTrue();
  });
});
