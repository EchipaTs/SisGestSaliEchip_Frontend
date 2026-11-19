// Modelul cererilor de examen, după entitatea ExamRequest din backend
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
