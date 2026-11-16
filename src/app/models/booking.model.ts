export type BookingStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface Booking {
  bookingId: number;
  roomId: number;
  userId: number;
  startTime: Date; // sau string dacă backend-ul trimite ISO string
  endTime: Date;
  purpose: string;
  status: BookingStatus;
}

export interface CreateBookingRequest {
  roomId: number;
  startTime: string;
  endTime: string;
  purpose: string;
}