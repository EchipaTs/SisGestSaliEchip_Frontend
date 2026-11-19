// Modelele rezervărilor, după răspunsurile și cererile din backend
import { ReservationStatus, ReservationType } from './enums';

export interface Reservation {
  reservationId: number;
  resourceId: number;
  roomName: string;
  userId: number;
  userName: string;
  startTime: string;
  endTime: string;
  type: ReservationType;
  status: ReservationStatus;
  reason?: string | null;
}

export interface CreateReservationRequest {
  resourceId: number;
  userId: number;
  startTime: string;
  endTime: string;
  reason?: string | null;
}

// Filtrele de la GET /reservations; cele lipsă nu se trimit
export interface ReservationQuery {
  roomId?: number;
  userId?: number;
  status?: ReservationStatus;
  from?: string;
  to?: string;
}
