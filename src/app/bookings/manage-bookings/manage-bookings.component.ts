import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface SecretariatBookingMock {
  id: number;
  applicant: string;
  role: string;
  roomName: string;
  date: Date;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
}

@Component({
  selector: 'app-manage-bookings',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule],
  templateUrl: './manage-bookings.component.html',
  styleUrls: ['./manage-bookings.component.scss']
})
export class ManageBookingsComponent {
  displayedColumns: string[] = ['applicant', 'roomName', 'date', 'time', 'purpose', 'status', 'actions'];
  
  // MOCK DATA: Baza de date simulată pe care o vede secretariatul
  allBookings: SecretariatBookingMock[] = [
    { id: 101, applicant: 'Andrei Popescu', role: 'Șef Grupă', roomName: 'Sala C201', date: new Date('2026-11-20'), startTime: '10:00', endTime: '12:00', purpose: 'Examen IP', status: 'Pending' },
    { id: 102, applicant: 'Prof. Ionescu', role: 'Profesor', roomName: 'Laborator A105', date: new Date('2026-11-21'), startTime: '14:00', endTime: '16:00', purpose: 'Recuperare Laborator', status: 'Pending' },
    { id: 103, applicant: 'Maria Stan', role: 'Șef Grupă', roomName: 'Sala E102', date: new Date('2026-11-18'), startTime: '08:00', endTime: '10:00', purpose: 'Prezentare Proiect', status: 'Approved' }
  ];

  onApprove(bookingId: number): void {
    const booking = this.allBookings.find(b => b.id === bookingId);
    if (booking) {
      booking.status = 'Approved';
      this.allBookings = [...this.allBookings]; // Re-randare tabel
    }
  }

  onReject(bookingId: number): void {
    if (confirm('Ești sigur că vrei să respingi această cerere?')) {
      const booking = this.allBookings.find(b => b.id === bookingId);
      if (booking) {
        booking.status = 'Rejected';
        this.allBookings = [...this.allBookings]; // Re-randare tabel
      }
    }
  }
}