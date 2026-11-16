// Serviciul pentru utilizatori (date locale)
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { MOCK_USERS } from '../data/mock-data';
import { CreateUserRequest, UpdateUserRequest, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private users: User[] = MOCK_USERS.map((user) => ({ ...user }));

  getAll(): Observable<User[]> {
    return of([...this.users]);
  }

  getById(id: number): Observable<User> {
    const user = this.users.find((item) => item.userId === id);
    return user ? of(user) : throwError(() => new Error('Utilizatorul nu a fost găsit.'));
  }

  create(request: CreateUserRequest): Observable<User> {
    if (this.emailExists(request.institutionalEmail)) {
      return throwError(() => new Error('Există deja un utilizator cu acest email.'));
    }

    const user: User = {
      userId: Math.max(0, ...this.users.map((item) => item.userId)) + 1,
      name: request.name,
      institutionalEmail: request.institutionalEmail,
      role: request.role,
    };
    this.users.push(user);
    return of(user);
  }

  update(id: number, request: UpdateUserRequest): Observable<User> {
    const index = this.users.findIndex((user) => user.userId === id);
    if (index === -1) {
      return throwError(() => new Error('Utilizatorul nu a fost găsit.'));
    }
    if (this.emailExists(request.institutionalEmail, id)) {
      return throwError(() => new Error('Există deja un utilizator cu acest email.'));
    }

    const updated: User = { userId: id, ...request };
    this.users[index] = updated;
    return of(updated);
  }

  delete(id: number): Observable<void> {
    this.users = this.users.filter((user) => user.userId !== id);
    return of(undefined);
  }

  private emailExists(email: string, ignoredUserId?: number): boolean {
    return this.users.some(
      (user) =>
        user.userId !== ignoredUserId &&
        user.institutionalEmail.toLowerCase() === email.toLowerCase(),
    );
  }
}
