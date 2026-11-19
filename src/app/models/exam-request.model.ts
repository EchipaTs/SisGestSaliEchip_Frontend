// Modelele cererilor de examen, după răspunsurile și cererile din backend
import { ReservationStatus } from './enums';

export interface ExamRequest {
  examRequestId: number;
  groupLeaderUserId: number;
  roomId: number;
  reservationId?: number | null;
  reviewedByUserId?: number | null;
  subject: string;
  groupCode: string;
  studentCount: number;
  startTime: string;
  endTime: string;
  state: ReservationStatus;
  comment?: string | null;
  createdAt: string;
}

export interface CreateExamRequestRequest {
  groupLeaderUserId: number;
  roomId: number;
  subject: string;
  groupCode: string;
  studentCount: number;
  startTime: string;
  endTime: string;
}

export interface ReviewExamRequestRequest {
  reviewedByUserId: number;
  approve: boolean;
  comment?: string | null;
}
