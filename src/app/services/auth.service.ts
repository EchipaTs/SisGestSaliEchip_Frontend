// Autentificarea: în sessionStorage se ține doar id-ul, rolul vine mereu de la server
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, share, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { USER_ROLE, UserRole } from '../models/enums';
import { User } from '../models/user.model';
import { UsersService } from './users.service';

const STORAGE_KEY = 'sgse.userId';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private usersService = inject(UsersService);

  private readonly currentUserSignal = signal<User | null>(null);
  private pendingRestore: Observable<User | null> | null = null;

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUserSignal() !== null);
  readonly role = computed<UserRole | null>(() => this.currentUserSignal()?.role ?? null);

  login(email: string, password: string): Observable<User> {
    return this.http
      .post<User>(`${environment.apiUrl}/auth/login`, {
        email: email.trim().toLowerCase(),
        password,
      })
      .pipe(tap((user) => this.startSession(user)));
  }

  logout(): void {
    this.currentUserSignal.set(null);
    clearStoredUserId();
  }

  // După reîncărcarea paginii, utilizatorul (cu tot cu rol) se citește de la server după id
  restoreSession(): Observable<User | null> {
    const currentUser = this.currentUserSignal();
    if (currentUser !== null) {
      return of(currentUser);
    }

    const userId = readStoredUserId();
    if (userId === null) {
      return of(null);
    }

    this.pendingRestore ??= this.usersService.getById(userId).pipe(
      tap((user) => this.currentUserSignal.set(user)),
      catchError(() => {
        clearStoredUserId();
        return of(null);
      }),
      finalize(() => (this.pendingRestore = null)),
      share(),
    );
    return this.pendingRestore;
  }

  // Adminul trece de orice verificare de rol - are acces peste tot în aplicație
  hasRole(...roles: UserRole[]): boolean {
    const role = this.role();
    return role !== null && (role === USER_ROLE.ADMIN || roles.includes(role));
  }

  refreshCurrentUser(user: User): void {
    if (this.currentUserSignal()?.userId === user.userId) {
      this.currentUserSignal.set(user);
    }
  }

  private startSession(user: User): void {
    this.currentUserSignal.set(user);
    try {
      sessionStorage.setItem(STORAGE_KEY, String(user.userId));
    } catch {
      // Fără sessionStorage sesiunea rămâne doar în memorie
    }
  }
}

function readStoredUserId(): number | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    const userId = Number(stored);
    if (stored !== null && Number.isInteger(userId) && userId > 0) {
      return userId;
    }
    clearStoredUserId();
    return null;
  } catch {
    return null;
  }
}

function clearStoredUserId(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nu există nimic de șters dacă sessionStorage nu este disponibil
  }
}
