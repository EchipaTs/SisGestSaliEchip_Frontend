// Valorile constante folosite de backend (clase statice cu constante în C#).
// În JSON se trimit și se primesc exact aceste stringuri, scrise cu litere mici.
// Nu scrie valorile direct în componente: folosește constantele de mai jos.

export const USER_ROLE = {
  TEACHER: 'teacher',
  SECRETARIAT: 'secretariat',
  GROUP_LEADER: 'group_leader',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export const USER_ROLE_VALUES: readonly UserRole[] = Object.values(USER_ROLE);

/** Denumirea rolului, afișată în formulare și liste. */
export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  teacher: 'Cadru didactic',
  secretariat: 'Secretariat',
  group_leader: 'Șef de grupă',
};

/** Textul etichetei colorate a rolului (REQ-06). */
export const USER_ROLE_BADGES: Readonly<Record<UserRole, string>> = {
  teacher: 'CADRU DIDACTIC',
  secretariat: 'SECRETARIAT',
  group_leader: 'ȘEF GRUPĂ',
};

export const RESERVATION_TYPE = {
  DIRECT: 'direct',
  EXAM: 'exam',
} as const;

export type ReservationType = (typeof RESERVATION_TYPE)[keyof typeof RESERVATION_TYPE];

export const RESERVATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  OVERWRITTEN: 'overwritten',
  FINALIZED: 'finalized',
} as const;

export type ReservationStatus = (typeof RESERVATION_STATUS)[keyof typeof RESERVATION_STATUS];

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (USER_ROLE_VALUES as readonly string[]).includes(value);
}
