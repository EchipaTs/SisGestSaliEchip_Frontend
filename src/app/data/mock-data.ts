// Date de test folosite de aplicație (fără legătură cu backend-ul)
import { Room } from '../models/room.model';
import { User } from '../models/user.model';

export const MOCK_ROOMS: Room[] = [
  {
    resourceId: 1,
    capacity: 60,
    building: 'C',
    resource: {
      resourceId: 1,
      name: 'C101',
      description: 'Sală de curs cu videoproiector',
      isActive: true,
    },
  },
  {
    resourceId: 2,
    capacity: 30,
    building: 'C',
    resource: { resourceId: 2, name: 'C204', description: 'Sală de seminar', isActive: true },
  },
  {
    resourceId: 3,
    capacity: 24,
    building: 'A',
    resource: {
      resourceId: 3,
      name: 'Laborator L3',
      description: 'Laborator cu 24 de calculatoare',
      isActive: true,
    },
  },
  {
    resourceId: 4,
    capacity: 200,
    building: 'B',
    resource: { resourceId: 4, name: 'Amfiteatru A', description: null, isActive: true },
  },
  {
    resourceId: 5,
    capacity: 150,
    building: 'B',
    resource: { resourceId: 5, name: 'Amfiteatru B', description: 'În renovare', isActive: false },
  },
];

export const MOCK_USERS: User[] = [
  { userId: 1, name: 'Maria Rusu', institutionalEmail: 'secretariat@usv.ro', role: 'secretariat' },
  { userId: 2, name: 'Ion Popescu', institutionalEmail: 'profesor@usv.ro', role: 'teacher' },
  {
    userId: 3,
    name: 'Ana Ștefan',
    institutionalEmail: 'sef.grupa@student.usv.ro',
    role: 'group_leader',
  },
  { userId: 4, name: 'Elena Moraru', institutionalEmail: 'elena.moraru@usv.ro', role: 'teacher' },
];
