import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { UserRole } from '../models/enums';
import { AuthService } from '../services/auth.service';
import { authGuard, guestGuard, roleGuard } from './auth.guard';

describe('auth guards', () => {
  const role = signal<UserRole | null>(null);
  const fakeAuthService = {
    isLoggedIn: () => role() !== null,
    hasRole: (...roles: UserRole[]) => {
      const current = role();
      return current !== null && roles.includes(current);
    },
  };

  function run(guard: CanActivateFn, url = '/users'): boolean | UrlTree {
    return TestBed.runInInjectionContext(
      () =>
        guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot) as boolean | UrlTree,
    );
  }

  function serialize(result: boolean | UrlTree): string | boolean {
    return result instanceof UrlTree ? TestBed.inject(Router).serializeUrl(result) : result;
  }

  beforeEach(() => {
    role.set(null);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: fakeAuthService }],
    });
  });

  it('authGuard sends anonymous users to login and keeps the requested URL', () => {
    expect(serialize(run(authGuard, '/rooms/3'))).toBe('/login?returnUrl=%2Frooms%2F3');
  });

  it('authGuard lets logged-in users through', () => {
    role.set('teacher');
    expect(run(authGuard)).toBeTrue();
  });

  it('guestGuard redirects logged-in users away from the login page', () => {
    role.set('teacher');
    expect(serialize(run(guestGuard))).toBe('/rooms');
  });

  it('guestGuard shows the login page to anonymous users', () => {
    expect(run(guestGuard)).toBeTrue();
  });

  it('roleGuard allows only the given roles', () => {
    const secretariatOnly = roleGuard('secretariat');

    role.set('secretariat');
    expect(run(secretariatOnly)).toBeTrue();

    role.set('teacher');
    expect(serialize(run(secretariatOnly))).toBe('/rooms');

    role.set('group_leader');
    expect(serialize(run(secretariatOnly))).toBe('/rooms');
  });
});
