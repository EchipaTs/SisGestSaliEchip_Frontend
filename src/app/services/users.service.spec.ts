import { TestBed } from '@angular/core/testing';
import { User } from '../models/user.model';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsersService);
  });

  it('creates a user without storing the password', () => {
    let created: User | undefined;
    service
      .create({
        name: 'Dan Lupu',
        institutionalEmail: 'dan.lupu@usv.ro',
        password: 'parola123',
        role: 'teacher',
      })
      .subscribe((user) => (created = user));

    expect(created?.userId).toBeGreaterThan(0);
    expect(Object.keys(created ?? {})).not.toContain('password');
  });

  it('rejects an email that is already used, ignoring case', () => {
    let error = '';
    service
      .create({
        name: 'Copie',
        institutionalEmail: 'PROFESOR@usv.ro',
        password: 'parola123',
        role: 'teacher',
      })
      .subscribe({ error: (err: Error) => (error = err.message) });

    expect(error).toBe('Există deja un utilizator cu acest email.');
  });

  it('lets a user keep their own email when updating', () => {
    let updated: User | undefined;
    service
      .update(2, { name: 'Ion P.', institutionalEmail: 'profesor@usv.ro', role: 'teacher' })
      .subscribe((user) => (updated = user));

    expect(updated?.name).toBe('Ion P.');
  });

  it("does not allow taking another user's email", () => {
    let error = '';
    service
      .update(2, { name: 'Ion', institutionalEmail: 'secretariat@usv.ro', role: 'teacher' })
      .subscribe({ error: (err: Error) => (error = err.message) });

    expect(error).toBe('Există deja un utilizator cu acest email.');
  });
});
