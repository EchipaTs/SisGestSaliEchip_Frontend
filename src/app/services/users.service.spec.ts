import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const baseUrl = `${environment.apiUrl}/users`;
  const teacher: User = {
    userId: 2,
    name: 'Ion Popescu',
    institutionalEmail: 'ion.popescu@usv.ro',
    role: 'teacher',
    department: 'Informatică',
  };

  let service: UsersService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UsersService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads all users with GET /users', () => {
    let result: User[] = [];
    service.getAll().subscribe((users) => (result = users));

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('GET');
    request.flush([teacher]);

    expect(result).toEqual([teacher]);
  });

  it('loads one user with GET /users/{id}', () => {
    let result: User | undefined;
    service.getById(2).subscribe((user) => (result = user));

    const request = http.expectOne(`${baseUrl}/2`);
    expect(request.request.method).toBe('GET');
    request.flush(teacher);

    expect(result).toEqual(teacher);
  });

  it('creates a user with POST /users, sending the password and the role field', () => {
    const body = {
      name: 'Dan Lupu',
      institutionalEmail: 'dan.lupu@usv.ro',
      password: 'parola123',
      role: 'teacher' as const,
      department: 'Matematică',
    };
    service.create(body).subscribe();

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush({ ...teacher, userId: 9, name: 'Dan Lupu' });
  });

  it('updates a user with PUT /users/{id} without a password', () => {
    const body = {
      name: 'Ion P.',
      institutionalEmail: 'ion.popescu@usv.ro',
      role: 'group_leader' as const,
      groupCode: '3141A',
    };
    service.update(2, body).subscribe();

    const request = http.expectOne(`${baseUrl}/2`);
    expect(request.request.method).toBe('PUT');
    expect(Object.keys(request.request.body as object)).not.toContain('password');
    expect(request.request.body).toEqual(body);
    request.flush({ ...teacher, ...body });
  });

  it('changes a password with PUT /users/{id}/password', () => {
    const body = { requestedByUserId: 9, newPassword: 'parolaNoua123' };
    service.changePassword(2, body).subscribe();

    const request = http.expectOne(`${baseUrl}/2/password`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    request.flush(null);
  });

  it('deletes a user with DELETE /users/{id}', () => {
    service.delete(2).subscribe();

    const request = http.expectOne(`${baseUrl}/2`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });

  it('passes the duplicate-email error on to the caller', () => {
    let message = '';
    service
      .create({
        name: 'Copie',
        institutionalEmail: 'ion.popescu@usv.ro',
        password: 'parola123',
        role: 'secretariat',
        office: 'Birou 12',
      })
      .subscribe({ error: (err: { error: string }) => (message = err.error) });

    http.expectOne(baseUrl).flush('Există deja un utilizator cu acest email.', {
      status: 400,
      statusText: 'Bad Request',
    });

    expect(message).toBe('Există deja un utilizator cu acest email.');
  });
});
