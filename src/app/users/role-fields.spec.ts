import { User } from '../models/user.model';
import { buildRoleFields, getRoleFieldValue } from './role-fields';

describe('role fields', () => {
  const base = { userId: 1, name: 'Ion Popescu', institutionalEmail: 'ion@usv.ro' };

  it('builds only the field that belongs to the role', () => {
    expect(buildRoleFields('teacher', 'Informatică')).toEqual({
      role: 'teacher',
      department: 'Informatică',
    });
    expect(buildRoleFields('secretariat', 'Birou 12')).toEqual({
      role: 'secretariat',
      office: 'Birou 12',
    });
    expect(buildRoleFields('group_leader', '3141A')).toEqual({
      role: 'group_leader',
      groupCode: '3141A',
    });
  });

  it('ignores the value given for the admin role, which has no extra field', () => {
    expect(buildRoleFields('admin', 'orice')).toEqual({ role: 'admin' });
  });

  it('returns an empty text for the admin role, which has no extra field', () => {
    expect(getRoleFieldValue({ ...base, role: 'admin' })).toBe('');
  });

  it('reads the field of the role from a user', () => {
    const teacher: User = { ...base, role: 'teacher', department: 'Informatică' };
    const leader: User = { ...base, role: 'group_leader', groupCode: '3141A' };

    expect(getRoleFieldValue(teacher)).toBe('Informatică');
    expect(getRoleFieldValue(leader)).toBe('3141A');
  });

  it('returns an empty text when the backend sent no value for the role', () => {
    expect(getRoleFieldValue({ ...base, role: 'secretariat' })).toBe('');
    expect(getRoleFieldValue({ ...base, role: 'secretariat', office: null })).toBe('');
  });

  it('ignores the fields of other roles', () => {
    const teacher: User = { ...base, role: 'teacher', office: 'Birou 3' };
    expect(getRoleFieldValue(teacher)).toBe('');
  });
});
