import { UserRole } from './enums';

export interface User {
  userId: number;
  name: string;
  institutionalEmail: string;
  role: UserRole;
  department: string | null;
  office: string | null;
  groupCode: string | null;
}

export interface CreateUserRequest {
  name: string;
  institutionalEmail: string;
  password: string;
  role: UserRole;
  department?: string | null;
  office?: string | null;
  groupCode?: string | null;
}

export interface UpdateUserRequest {
  name: string;
  institutionalEmail: string;
  role: UserRole;
  department?: string | null;
  office?: string | null;
  groupCode?: string | null;
}