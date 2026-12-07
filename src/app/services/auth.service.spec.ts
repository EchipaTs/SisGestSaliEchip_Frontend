import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

const STORAGE_KEY = 'sgse.userId';

describe('AuthService', () => {
  const teacher: User = {
    userId: 2,
    name: 'Ion Popescu',
    institutionalEmail: 'ion.popescu@usv.ro',
    role: 'teacher',
    department: 'Informatică',
  };

  let service: AuthService;
  let http: HttpTestingController;

  function createService(): void {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => sessionStorage.clear());

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  describe('login', () => {
    beforeEach(createService);

    it('posts the trimmed lowercase email with the password and signs the user in', () => {
      service.login('  ION.Popescu@usv.ro ', 'parola123').subscribe();

      const request = http.expectOne(`${environment.apiUrl}/auth/login`);
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({
        email: 'ion.popescu@usv.ro',
        password: 'parola123',
      });
      request.flush(teacher);

      expect(service.isLoggedIn()).toBeTrue();
      expect(service.role()).toBe('teacher');
      expect(service.hasRole('teacher', 'secretariat')).toBeTrue();
      expect(service.hasRole('group_leader')).toBeFalse();
    });

    it('keeps only the user id in sessionStorage, never the role', () => {
      service.login('ion.popescu@usv.ro', 'parola123').subscribe();
      http.expectOne(`${environment.apiUrl}/auth/login`).flush(teacher);

      expect(sessionStorage.getItem(STORAGE_KEY)).toBe('2');
      expect(JSON.stringify({ ...sessionStorage })).not.toContain('teacher');
    });

    it('stays logged out when the credentials are wrong', () => {
      let status = 0;
      service
        .login('ion.popescu@usv.ro', 'gresita')
        .subscribe({ error: (err: { status: number }) => (status = err.status) });
      http
        .expectOne(`${environment.apiUrl}/auth/login`)
        .flush('Credențiale invalide.', { status: 401, statusText: 'Unauthorized' });

      expect(status).toBe(401);
      expect(service.isLoggedIn()).toBeFalse();
      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('clears the session on logout', () => {
      service.login('ion.popescu@usv.ro', 'parola123').subscribe();
      http.expectOne(`${environment.apiUrl}/auth/login`).flush(teacher);

      service.logout();

      expect(service.currentUser()).toBeNull();
      expect(service.role()).toBeNull();
      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('lets the admin role through any hasRole check, even one that does not list it', () => {
      const admin: User = {
        userId: 9,
        name: 'Admin Principal',
        institutionalEmail: 'admin@usv.ro',
        role: 'admin',
      };
      service.login('admin@usv.ro', 'parola123').subscribe();
      http.expectOne(`${environment.apiUrl}/auth/login`).flush(admin);

      expect(service.hasRole('secretariat')).toBeTrue();
      expect(service.hasRole('teacher', 'group_leader')).toBeTrue();
    });

    it('updates the logged-in user only when the saved user is the same one', () => {
      service.login('ion.popescu@usv.ro', 'parola123').subscribe();
      http.expectOne(`${environment.apiUrl}/auth/login`).flush(teacher);

      service.refreshCurrentUser({ ...teacher, userId: 99, name: 'Altcineva' });
      expect(service.currentUser()?.name).toBe('Ion Popescu');

      service.refreshCurrentUser({ ...teacher, name: 'Ion P.' });
      expect(service.currentUser()?.name).toBe('Ion P.');
    });
  });

  describe('restoreSession', () => {
    it('returns no user and makes no request when nothing is stored', () => {
      createService();
      let result: User | null | undefined;
      service.restoreSession().subscribe((user) => (result = user));

      expect(result).toBeNull();
      http.expectNone(`${environment.apiUrl}/users/2`);
    });

    it('loads the user from the server, so the role comes from the server', () => {
      sessionStorage.setItem(STORAGE_KEY, '2');
      createService();
      let result: User | null | undefined;
      service.restoreSession().subscribe((user) => (result = user));

      const request = http.expectOne(`${environment.apiUrl}/users/2`);
      expect(request.request.method).toBe('GET');
      request.flush(teacher);

      expect(result).toEqual(teacher);
      expect(service.role()).toBe('teacher');
    });

    it('ignores a role written by hand in sessionStorage', () => {
      sessionStorage.setItem(STORAGE_KEY, '2');
      sessionStorage.setItem('role', 'secretariat');
      createService();
      service.restoreSession().subscribe();
      http.expectOne(`${environment.apiUrl}/users/2`).flush(teacher);

      expect(service.hasRole('secretariat')).toBeFalse();
      expect(service.role()).toBe('teacher');
    });

    it('shares one request between callers that restore at the same time', () => {
      sessionStorage.setItem(STORAGE_KEY, '2');
      createService();
      const results: (User | null)[] = [];
      service.restoreSession().subscribe((user) => results.push(user));
      service.restoreSession().subscribe((user) => results.push(user));

      http.expectOne(`${environment.apiUrl}/users/2`).flush(teacher);

      expect(results).toEqual([teacher, teacher]);
    });

    it('does not ask the server again once the user is known', () => {
      sessionStorage.setItem(STORAGE_KEY, '2');
      createService();
      service.restoreSession().subscribe();
      http.expectOne(`${environment.apiUrl}/users/2`).flush(teacher);

      let result: User | null | undefined;
      service.restoreSession().subscribe((user) => (result = user));

      expect(result).toEqual(teacher);
      http.expectNone(`${environment.apiUrl}/users/2`);
    });

    it('drops a stored id that is not a positive whole number', () => {
      sessionStorage.setItem(STORAGE_KEY, '{"role":"secretariat"}');
      createService();
      let result: User | null | undefined;
      service.restoreSession().subscribe((user) => (result = user));

      expect(result).toBeNull();
      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('signs out when the server no longer knows the user', () => {
      sessionStorage.setItem(STORAGE_KEY, '2');
      createService();
      let result: User | null | undefined;
      service.restoreSession().subscribe((user) => (result = user));
      http
        .expectOne(`${environment.apiUrl}/users/2`)
        .flush('Utilizatorul nu există.', { status: 404, statusText: 'Not Found' });

      expect(result).toBeNull();
      expect(service.isLoggedIn()).toBeFalse();
      expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });
});
