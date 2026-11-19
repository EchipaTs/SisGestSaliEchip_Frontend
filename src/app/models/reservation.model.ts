// Modelul rezervărilor, după entitatea Reservation din backend
import { ReservationStatus, ReservationType } from './enums';

export interface Reservation {
  reservationId: number;
  resourceId: number;
  userId: number;
  startTime: string;
  endTime: string;
  type: ReservationType;
  status: ReservationStatus;
  reason?: string | null;
}
