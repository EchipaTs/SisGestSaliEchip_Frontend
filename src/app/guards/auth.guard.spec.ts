import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { UserRole } from '../models/enums';
import { User } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { authGuard, getHomeRoute, guestGuard, homeGuard, roleGuard } from './auth.guard';

describe('auth guards', () => {
  const role = signal<UserRole | null>(null);
  const fakeAuthService = {
    restoreSession: (): Observable<User | null> =>
      of(
        role() === null
          ? null
          : { userId: 1, name: 'Ion', institutionalEmail: 'ion@usv.ro', role: role() as UserRole },
      ),
    role: () => role(),
    hasRole: (...roles: UserRole[]) => {
      const current = role();
      return current !== null && roles.includes(current);
    },
  };

  function run(guard: CanActivateFn, url = '/users'): Promise<boolean | UrlTree> {
    return TestBed.runInInjectionContext(() =>
      firstValueFrom(
        guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot) as Observable<
          boolean | UrlTree
        >,
      ),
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

  it('authGuard sends anonymous users to login and keeps the requested URL', async () => {
    expect(serialize(await run(authGuard, '/rooms/3'))).toBe('/login?returnUrl=%2Frooms%2F3');
  });

  it('authGuard lets logged-in users through', async () => {
    role.set('teacher');
    expect(await run(authGuard)).toBeTrue();
  });

  it('guestGuard redirects logged-in users away from the login page', async () => {
    role.set('teacher');
    expect(serialize(await run(guestGuard))).toBe('/rooms');
  });

  it('guestGuard sends the administrator straight to the admin panel', async () => {
    role.set('secretariat');
    expect(serialize(await run(guestGuard))).toBe('/admin');
  });

  it('guestGuard shows the login page to anonymous users', async () => {
    expect(await run(guestGuard)).toBeTrue();
  });

  it('roleGuard allows only the given roles', async () => {
    const secretariatOnly = roleGuard('secretariat');

    role.set('secretariat');
    expect(await run(secretariatOnly)).toBeTrue();

    role.set('teacher');
    expect(serialize(await run(secretariatOnly))).toBe('/rooms');

    role.set('group_leader');
    expect(serialize(await run(secretariatOnly))).toBe('/rooms');
  });

  it('roleGuard sends a teacher who opens the admin panel to the rooms page', async () => {
    role.set('teacher');
    expect(serialize(await run(roleGuard('secretariat'), '/admin'))).toBe('/rooms');
  });

  it('homeGuard sends each role to its start page', async () => {
    role.set('secretariat');
    expect(serialize(await run(homeGuard, '/'))).toBe('/admin');

    role.set('group_leader');
    expect(serialize(await run(homeGuard, '/'))).toBe('/rooms');
  });

  it('getHomeRoute gives the admin panel to the secretariat and to the admin role', () => {
    expect(getHomeRoute('secretariat')).toBe('/admin');
    expect(getHomeRoute('admin')).toBe('/admin');
    expect(getHomeRoute('teacher')).toBe('/rooms');
    expect(getHomeRoute('group_leader')).toBe('/rooms');
    expect(getHomeRoute(null)).toBe('/rooms');
  });
});
