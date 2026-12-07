import { ExamRequest } from '../models/exam-request.model';
import { Room } from '../models/room.model';
import { User } from '../models/user.model';
import { countUsersByRole, summarizeExamRequests, summarizeRooms } from './admin-stats';

function room(resourceId: number, building: string, capacity: number, isActive?: boolean): Room {
  return {
    resourceId,
    building,
    capacity,
    resource: isActive === undefined ? null : { resourceId, name: `S${resourceId}`, isActive },
  };
}

function examRequest(examRequestId: number, state: ExamRequest['state']): ExamRequest {
  return {
    examRequestId,
    groupLeaderUserId: 5,
    roomId: 1,
    subject: 'Ingineria Programelor',
    groupCode: '3141A',
    studentCount: 28,
    startTime: '2026-12-10T09:00:00',
    endTime: '2026-12-10T11:00:00',
    state,
    createdAt: '2026-11-19T08:00:00',
  };
}

describe('admin stats', () => {
  it('counts the users of each role, including roles with no users', () => {
    const users: User[] = [
      { userId: 1, name: 'A', institutionalEmail: 'a@usv.ro', role: 'teacher' },
      { userId: 2, name: 'B', institutionalEmail: 'b@usv.ro', role: 'teacher' },
      { userId: 3, name: 'C', institutionalEmail: 'c@usv.ro', role: 'secretariat' },
    ];

    expect(countUsersByRole(users)).toEqual([
      { role: 'teacher', count: 2 },
      { role: 'secretariat', count: 1 },
      { role: 'group_leader', count: 0 },
      { role: 'admin', count: 0 },
    ]);
  });

  it('summarizes the rooms: active, inactive, buildings and total capacity', () => {
    const summary = summarizeRooms([
      room(1, 'C', 40, true),
      room(2, 'C', 60, true),
      room(3, 'D', 100, false),
      room(4, ' ', 20),
    ]);

    expect(summary).toEqual({
      total: 4,
      active: 2,
      inactive: 2,
      buildings: 2,
      totalCapacity: 220,
    });
  });

  it('returns zeros when there are no rooms or users', () => {
    expect(summarizeRooms([])).toEqual({
      total: 0,
      active: 0,
      inactive: 0,
      buildings: 0,
      totalCapacity: 0,
    });
    expect(countUsersByRole([]).every((item) => item.count === 0)).toBeTrue();
  });

  it('counts the exam requests by state', () => {
    const summary = summarizeExamRequests([
      examRequest(1, 'pending'),
      examRequest(2, 'pending'),
      examRequest(3, 'approved'),
      examRequest(4, 'rejected'),
    ]);

    expect(summary).toEqual({ total: 4, pending: 2, approved: 1, rejected: 1 });
    expect(summarizeExamRequests([])).toEqual({ total: 0, pending: 0, approved: 0, rejected: 0 });
  });
});
