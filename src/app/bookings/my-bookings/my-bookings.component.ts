import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';

// Interfața locală temporară pentru a simula datele de la backend
interface BookingMock {
  id: number;
  roomName: string;
  date: Date;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
}

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule],
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.scss']
})
export class MyBookingsComponent {
  // Coloanele care vor fi afișate efectiv în tabelul HTML
  displayedColumns: string[] = ['roomName', 'purpose', 'date', 'time', 'status', 'actions'];
  
  // Date simulate (Mock Data)
  bookings: BookingMock[] = [
    { id: 1, roomName: 'Sala C201', date: new Date('2026-11-20'), startTime: '10:00', endTime: '12:00', purpose: 'Examen IP', status: 'Pending' },
    { id: 2, roomName: 'Sala C201', date: new Date('2026-11-18'), startTime: '14:00', endTime: '16:00', purpose: 'Prezentare Proiect', status: 'Approved' },
    { id: 3, roomName: 'Sala A105', date: new Date('2026-11-10'), startTime: '08:00', endTime: '10:00', purpose: 'Recuperare curs', status: 'Rejected' }
  ];

  onCancelBooking(bookingId: number): void {
    if (confirm('Ești sigur că vrei să anulezi această cerere?')) {
      const booking = this.bookings.find(b => b.id === bookingId);
      if (booking) {
        booking.status = 'Cancelled';
        // Angular actualizează interfața doar dacă detectează un array nou, așa că recreăm lista:
        this.bookings = [...this.bookings];
      }
    }
  }
}