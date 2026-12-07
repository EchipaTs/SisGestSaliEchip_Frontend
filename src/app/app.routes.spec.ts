import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { UserRole } from './models/enums';
import { User } from './models/user.model';
import { AuthService } from './services/auth.service';
import { routes } from './app.routes';

describe('app routes', () => {
  const user = signal<User | null>(null);
  const fakeAuthService = {
    currentUser: user.asReadonly(),
    role: computed<UserRole | null>(() => user()?.role ?? null),
    isLoggedIn: computed(() => user() !== null),
    restoreSession: () => of(user()),
    hasRole: (...roles: UserRole[]) => {
      const role = user()?.role;
      return role !== undefined && (role === 'admin' || roles.includes(role));
    },
    logout: () => user.set(null),
  };

  function signIn(role: UserRole | null): void {
    user.set(
      role === null
        ? null
        : { userId: 1, name: 'Ion Popescu', institutionalEmail: 'i@usv.ro', role },
    );
  }

  let harness: RouterTestingHarness;

  async function open(url: string): Promise<string> {
    await harness.navigateByUrl(url);
    return TestBed.inject(Router).url;
  }

  beforeEach(async () => {
    signIn(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: fakeAuthService },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('opens the admin panel at the start address for the secretariat', async () => {
    signIn('secretariat');
    expect(await open('/')).toBe('/admin');
  });

  it('opens the admin panel at the start address for the admin role too', async () => {
    signIn('admin');
    expect(await open('/')).toBe('/admin');
  });

  it('lets the admin role into every page that is otherwise restricted to the secretariat', async () => {
    signIn('admin');
    for (const url of ['/admin', '/manage-requests', '/users', '/occupancy-stats', '/schedule-sync']) {
      expect(await open(url)).toBe(url);
    }
  });

  it('opens the rooms page at the start address for a teacher', async () => {
    signIn('teacher');
    expect(await open('/')).toBe('/rooms');
  });

  it('opens the rooms page at the start address for a group leader', async () => {
    signIn('group_leader');
    expect(await open('/')).toBe('/rooms');
  });

  it('keeps the admin panel closed to teachers and group leaders', async () => {
    signIn('teacher');
    expect(await open('/admin')).toBe('/rooms');
  });

  it('opens the calendar of a room for every logged in role', async () => {
    for (const role of ['teacher', 'group_leader', 'secretariat'] as const) {
      signIn(role);
      expect(await open('/rooms/3/calendar')).toBe('/rooms/3/calendar');
    }
  });

  it('opens the own bookings page for every logged in role', async () => {
    for (const role of ['teacher', 'group_leader', 'secretariat'] as const) {
      signIn(role);
      expect(await open('/my-bookings')).toBe('/my-bookings');
    }
  });

  it('opens the profile page for every logged in role', async () => {
    for (const role of ['teacher', 'group_leader', 'secretariat'] as const) {
      signIn(role);
      expect(await open('/profile')).toBe('/profile');
    }
  });

  it('opens the exam requests page for the secretariat', async () => {
    signIn('secretariat');
    expect(await open('/manage-requests')).toBe('/manage-requests');
  });

  it('keeps the exam requests page closed to group leaders', async () => {
    signIn('group_leader');
    expect(await open('/manage-requests')).toBe('/rooms');
  });

  it('opens the occupancy statistics page for the secretariat', async () => {
    signIn('secretariat');
    expect(await open('/occupancy-stats')).toBe('/occupancy-stats');
  });

  it('keeps the occupancy statistics page closed to teachers', async () => {
    signIn('teacher');
    expect(await open('/occupancy-stats')).toBe('/rooms');
  });

  it('opens the schedule sync page for the secretariat', async () => {
    signIn('secretariat');
    expect(await open('/schedule-sync')).toBe('/schedule-sync');
  });

  it('keeps the schedule sync page closed to teachers', async () => {
    signIn('teacher');
    expect(await open('/schedule-sync')).toBe('/rooms');
  });

  it('sends anonymous users to login and remembers the page they wanted', async () => {
    expect(await open('/admin')).toBe('/login?returnUrl=%2Fadmin');
  });
});
