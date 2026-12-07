// Modelele pentru utilizatori
import { UserRole } from './enums';

export interface User {
  userId: number;
  name: string;
  institutionalEmail: string;
  role: UserRole;
  department?: string | null;
  office?: string | null;
  groupCode?: string | null;
}

// Fiecare rol trimite doar câmpul lui: department, office sau groupCode; adminul n-are câmp suplimentar
export type RoleFields =
  | { role: 'teacher'; department: string }
  | { role: 'secretariat'; office: string }
  | { role: 'group_leader'; groupCode: string }
  | { role: 'admin' };

interface UserDetails {
  name: string;
  institutionalEmail: string;
}

export type CreateUserRequest = UserDetails & { password: string } & RoleFields;

export type UpdateUserRequest = UserDetails & RoleFields;

// Doar adminul poate schimba parola altui utilizator (și pe a sa); backend-ul identifică
// adminul după requestedByUserId, nu după autentificare, până vom avea JWT
export interface ChangePasswordRequest {
  requestedByUserId: number;
  newPassword: string;
}
