// Modelul pentru utilizatori
import { UserRole } from './enums';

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

export interface UpdateUserRequest {
  name: string;
  institutionalEmail: string;
  role: UserRole;
}
