// Câmpul specific rolului: citirea lui dintr-un utilizator și construirea lui pentru cerere
import { USER_ROLE_EXTRA_FIELD, UserRole } from '../models/enums';
import { RoleFields, User } from '../models/user.model';

export function getRoleFieldValue(user: User): string {
  return user[USER_ROLE_EXTRA_FIELD[user.role]] ?? '';
}

export function buildRoleFields(role: UserRole, value: string): RoleFields {
  switch (role) {
    case 'teacher':
      return { role, department: value };
    case 'secretariat':
      return { role, office: value };
    case 'group_leader':
      return { role, groupCode: value };
  }
}
