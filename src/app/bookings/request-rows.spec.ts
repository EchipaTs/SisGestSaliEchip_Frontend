import { ExamRequest } from '../models/exam-request.model';
import { Room } from '../models/room.model';
import { User } from '../models/user.model';
import { buildRequestRows, filterRequestRows } from './request-rows';

function request(overrides: Partial<ExamRequest>): ExamRequest {
  return {
    examRequestId: 1,
    groupLeaderUserId: 5,
    roomId: 3,
    subject: 'Ingineria Programelor',
    groupCode: '3141A',
    studentCount: 28,
    startTime: '2026-12-10T09:00:00',
    endTime: '2026-12-10T11:00:00',
    state: 'pending',
    createdAt: '2026-11-19T08:00:00',
    ...overrides,
  };
}

const ROOMS: Room[] = [
  {
    resourceId: 3,
    capacity: 60,
    building: 'C',
    resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
  },
];

const USERS: User[] = [
  {
    userId: 5,
    name: 'Ana Pop',
    institutionalEmail: 'ana.pop@student.usv.ro',
    role: 'group_leader',
    groupCode: '3141A',
  },
];

describe('request rows', () => {
  it('adds the room, the leader and the interval to each request', () => {
    const [row] = buildRequestRows([request({})], ROOMS, USERS);

    expect(row.roomName).toBe('C101');
    expect(row.leaderName).toBe('Ana Pop');
    expect(row.interval).toBe('10.12.2026, 09:00–11:00');
    expect(row.isPending).toBeTrue();
  });

  it('falls back to the ids when the room or the user is unknown', () => {
    const [row] = buildRequestRows([request({ roomId: 99, groupLeaderUserId: 77 })], ROOMS, USERS);

    expect(row.roomName).toBe('Sala #99');
    expect(row.leaderName).toBe('Utilizator #77');
  });

  it('puts the pending requests first and the newest first inside each group', () => {
    const rows = buildRequestRows(
      [
        request({ examRequestId: 1, state: 'approved', createdAt: '2026-11-19T10:00:00' }),
        request({ examRequestId: 2, createdAt: '2026-11-17T10:00:00' }),
        request({ examRequestId: 3, createdAt: '2026-11-18T10:00:00' }),
        request({ examRequestId: 4, state: 'rejected', createdAt: '2026-11-10T10:00:00' }),
      ],
      ROOMS,
      USERS,
    );

    expect(rows.map((row) => row.request.examRequestId)).toEqual([3, 2, 1, 4]);
  });

  it('can keep only the pending requests', () => {
    const rows = buildRequestRows(
      [request({ examRequestId: 1 }), request({ examRequestId: 2, state: 'approved' })],
      ROOMS,
      USERS,
    );

    expect(filterRequestRows(rows, true).map((row) => row.request.examRequestId)).toEqual([1]);
    expect(filterRequestRows(rows, false).length).toBe(2);
  });
});
