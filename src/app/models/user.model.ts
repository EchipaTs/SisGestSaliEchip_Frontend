import { UserRole } from './enums';

/** Utilizator, așa cum îl întoarce backend-ul (UserDto), fără parolă și fără hash. */
export interface User {
  userId: number;
  name: string;
  institutionalEmail: string;
  role: UserRole;
}

export interface CreateUserRequest {
  name: string;
  institutionalEmail: string;
  password: string;
  role: UserRole;
}

/** La actualizare nu se trimite parola. */
export interface UpdateUserRequest {
  name: string;
  institutionalEmail: string;
  role: UserRole;
}
