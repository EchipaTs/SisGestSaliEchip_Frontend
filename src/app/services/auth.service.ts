import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { isUserRole, UserRole } from '../models/enums';
import { User } from '../models/user.model';
import { UsersService } from './users.service';

const STORAGE_KEY = 'sgse.currentUser';

/**
 * TEMPORAR, până când backend-ul are autentificare (login + JWT).
 *
 * Backend-ul nu expune încă un endpoint de login, deci utilizatorul este căutat după
 * emailul instituțional în GET /api/users, iar parola NU este verificată.
 * Scopul este ca meniul pe roluri și protecția rutelor să funcționeze de acum.
 * Când apare endpoint-ul de login, se schimbă doar metoda login() din acest serviciu.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private usersService = inject(UsersService);

  private readonly currentUserSignal = signal<User | null>(readStoredUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUserSignal() !== null);
  readonly role = computed<UserRole | null>(() => this.currentUserSignal()?.role ?? null);

  /** Întoarce utilizatorul găsit sau null dacă nu există un cont cu acest email. */
  login(email: string): Observable<User | null> {
    const normalizedEmail = email.trim().toLowerCase();
    return this.usersService.getAll().pipe(
      map(
        (users) =>
          users.find((user) => user.institutionalEmail.toLowerCase() === normalizedEmail) ?? null,
      ),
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

  /** Actualizează datele utilizatorului curent după ce au fost modificate în aplicație. */
  refreshCurrentUser(user: User): void {
    if (this.currentUserSignal()?.userId === user.userId) {
      this.setCurrentUser(user);
    }
  }

  private setCurrentUser(user: User | null): void {
    this.currentUserSignal.set(user);
    try {
      if (user) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // sessionStorage poate lipsi (de exemplu în modul privat); sesiunea rămâne în memorie.
    }
  }
}

function readStoredUser(): User | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<Record<keyof User, unknown>>;
  return (
    typeof candidate.userId === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.institutionalEmail === 'string' &&
    isUserRole(candidate.role)
  );
}
