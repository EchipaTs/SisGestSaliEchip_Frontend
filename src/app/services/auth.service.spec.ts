import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

const USERS: User[] = [
  { userId: 1, name: 'Ion Popescu', institutionalEmail: 'ion.popescu@usv.ro', role: 'teacher' },
  { userId: 2, name: 'Maria Rusu', institutionalEmail: 'maria.rusu@usv.ro', role: 'secretariat' },
];

describe('AuthService', () => {
  let http: HttpTestingController;

  function createService(): AuthService {
    return TestBed.inject(AuthService);
  }

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('logs in the user whose email matches, ignoring case and spaces', () => {
    const service = createService();
    let result: User | null | undefined;

    service.login('  MARIA.Rusu@usv.ro ').subscribe((user) => (result = user));
    http.expectOne(`${environment.apiUrl}/users`).flush(USERS);

    expect(result?.userId).toBe(2);
    expect(service.isLoggedIn()).toBeTrue();
    expect(service.role()).toBe('secretariat');
    expect(service.hasRole('secretariat')).toBeTrue();
    expect(service.hasRole('teacher')).toBeFalse();
  });

  it('returns null and stays logged out when no account has the email', () => {
    const service = createService();
    let result: User | null | undefined;

    service.login('nimeni@usv.ro').subscribe((user) => (result = user));
    http.expectOne(`${environment.apiUrl}/users`).flush(USERS);

    expect(result).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.hasRole('teacher')).toBeFalse();
  });

  it('keeps the session in sessionStorage and clears it on logout', () => {
    const service = createService();
    service.login('ion.popescu@usv.ro').subscribe();
    http.expectOne(`${environment.apiUrl}/users`).flush(USERS);
    expect(sessionStorage.getItem('sgse.currentUser')).toContain('ion.popescu@usv.ro');

    service.logout();
    expect(service.currentUser()).toBeNull();
    expect(sessionStorage.getItem('sgse.currentUser')).toBeNull();
  });

  it('restores a valid stored user and ignores an invalid one', () => {
    sessionStorage.setItem('sgse.currentUser', JSON.stringify(USERS[0]));
    expect(createService().currentUser()?.name).toBe('Ion Popescu');
  });

  it('ignores a stored user with an unknown role', () => {
    sessionStorage.setItem('sgse.currentUser', JSON.stringify({ ...USERS[0], role: 'admin' }));
    expect(createService().currentUser()).toBeNull();
  });

  it('ignores corrupted stored data', () => {
    sessionStorage.setItem('sgse.currentUser', '{not json');
    expect(createService().currentUser()).toBeNull();
  });
});
