// Serviciul de autentificare: utilizatorul conectat și rolul lui
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { UserRole } from '../models/enums';
import { User } from '../models/user.model';
import { UsersService } from './users.service';

const STORAGE_KEY = 'sgse.currentUser';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private usersService = inject(UsersService);

  private readonly currentUserSignal = signal<User | null>(readStoredUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUserSignal() !== null);
  readonly role = computed<UserRole | null>(() => this.currentUserSignal()?.role ?? null);

  login(email: string): Observable<User | null> {
    const normalizedEmail = email.trim().toLowerCase();
    return this.usersService.getAll().pipe(
      map((users) => users.find((user) => user.institutionalEmail === normalizedEmail) ?? null),
      tap((user) => {
        if (user) {
          this.setCurrentUser(user);
        }
      }),
    );
  }

  logout(): void {
    this.setCurrentUser(null);
  }

  hasRole(...roles: UserRole[]): boolean {
    const role = this.role();
    return role !== null && roles.includes(role);
  }

  refreshCurrentUser(user: User): void {
    if (this.currentUserSignal()?.userId === user.userId) {
      this.setCurrentUser(user);
    }
  }

  private setCurrentUser(user: User | null): void {
    this.currentUserSignal.set(user);
    if (user) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }
}

function readStoredUser(): User | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as User) : null;
  } catch {
    return null;
  }
}
