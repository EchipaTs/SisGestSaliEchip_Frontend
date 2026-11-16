import { TestBed } from '@angular/core/testing';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => sessionStorage.clear());

  it('logs in the user whose email matches, ignoring case and spaces', () => {
    let result: User | null = null;
    service.login('  SECRETARIAT@usv.ro ').subscribe((user) => (result = user));

    expect(result).not.toBeNull();
    expect(service.isLoggedIn()).toBeTrue();
    expect(service.role()).toBe('secretariat');
    expect(service.hasRole('secretariat')).toBeTrue();
    expect(service.hasRole('teacher')).toBeFalse();
  });

  it('returns null and stays logged out when no account has the email', () => {
    let result: User | null | undefined;
    service.login('nimeni@usv.ro').subscribe((user) => (result = user));

    expect(result).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('keeps the session in sessionStorage and clears it on logout', () => {
    service.login('profesor@usv.ro').subscribe();
    expect(sessionStorage.getItem('sgse.currentUser')).toContain('profesor@usv.ro');

    service.logout();
    expect(service.currentUser()).toBeNull();
    expect(sessionStorage.getItem('sgse.currentUser')).toBeNull();
  });
});
