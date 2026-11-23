// Valorile fixe folosite în aplicație: roluri și statusuri
export const USER_ROLE = {
  TEACHER: 'teacher',
  SECRETARIAT: 'secretariat',
  GROUP_LEADER: 'group_leader',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export const USER_ROLE_VALUES: readonly UserRole[] = Object.values(USER_ROLE);

export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  teacher: 'Cadru didactic',
  secretariat: 'Secretariat',
  group_leader: 'Șef de grupă',
};

export const USER_ROLE_BADGES: Readonly<Record<UserRole, string>> = {
  teacher: 'CADRU DIDACTIC',
  secretariat: 'SECRETARIAT',
  group_leader: 'ȘEF GRUPĂ',
};

// Câmpul suplimentar cerut de backend pentru fiecare rol
export const USER_ROLE_EXTRA_FIELD = {
  teacher: 'department',
  secretariat: 'office',
  group_leader: 'groupCode',
} as const satisfies Record<UserRole, string>;

export type UserRoleExtraField = (typeof USER_ROLE_EXTRA_FIELD)[UserRole];

export const USER_ROLE_EXTRA_FIELD_LABELS: Readonly<Record<UserRoleExtraField, string>> = {
  department: 'Departament',
  office: 'Birou',
  groupCode: 'Cod grupă',
};

export const RESERVATION_TYPE = {
  DIRECT: 'direct',
  EXAM: 'exam',
} as const;

export type ReservationType = (typeof RESERVATION_TYPE)[keyof typeof RESERVATION_TYPE];

export const RESERVATION_TYPE_LABELS: Readonly<Record<ReservationType, string>> = {
  direct: 'Rezervare directă',
  exam: 'Examen',
};

export const RESERVATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  OVERWRITTEN: 'overwritten',
  FINALIZED: 'finalized',
} as const;

export type ReservationStatus = (typeof RESERVATION_STATUS)[keyof typeof RESERVATION_STATUS];

export const RESERVATION_STATUS_LABELS: Readonly<Record<ReservationStatus, string>> = {
  pending: 'În așteptare',
  approved: 'Aprobată',
  rejected: 'Respinsă',
  cancelled: 'Anulată',
  overwritten: 'Suprascrisă',
  finalized: 'Finalizată',
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (USER_ROLE_VALUES as readonly string[]).includes(value);
}
