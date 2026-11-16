import { Component, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';

// --- COMPONENTA PENTRU FEREASTRA POP-UP (DIALOG) ---
@Component({
  selector: 'app-booking-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormsModule],
  template: `
    <h2 mat-dialog-title>Cerere Rezervare</h2>
    <mat-dialog-content>
      <p>Data solicitată: <strong>{{ data.date | date:'dd.MM.yyyy' }}</strong></p>
      
      <mat-form-field appearance="outline" style="width: 100%; margin-top: 15px;">
        <mat-label>Motivul rezervării (ex. Examen IP)</mat-label>
        <input matInput [(ngModel)]="purpose" placeholder="Introdu motivul...">
      </mat-form-field>

      <div style="display: flex; gap: 15px;">
        <mat-form-field appearance="outline" style="width: 50%;">
          <mat-label>Ora de început</mat-label>
          <input matInput type="time" [(ngModel)]="startTime">
        </mat-form-field>

        <mat-form-field appearance="outline" style="width: 50%;">
          <mat-label>Ora de sfârșit</mat-label>
          <input matInput type="time" [(ngModel)]="endTime">
        </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Anulează</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="!purpose || !startTime || !endTime">Trimite Cererea</button>
    </mat-dialog-actions>
  `
})
export class BookingDialogComponent {
  purpose: string = '';
  startTime: string = '';
  endTime: string = '';

  constructor(
    public dialogRef: MatDialogRef<BookingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { date: Date }
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    this.dialogRef.close({
      purpose: this.purpose,
      startTime: this.startTime,
      endTime: this.endTime,
      date: this.data.date
    });
  }
}

// --- COMPONENTA PRINCIPALĂ (PAGINA DE CALENDAR) ---
@Component({
  selector: 'app-room-calendar',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatDatepickerModule, MatButtonModule, MatDialogModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './room-calendar.component.html',
  styleUrls: ['./room-calendar.component.scss']
})
export class RoomCalendarComponent {
  selectedDate: Date | null = null;
  readonly dialog = Inject(MatDialog);

  // MOCK DATA: Simulăm zile care sunt deja ocupate de alte examene (ex. mâine și poimâine)
  occupiedDates: Date[] = [
    new Date(new Date().setDate(new Date().getDate() + 1)),
    new Date(new Date().setDate(new Date().getDate() + 2))
  ];

  // Funcție care blochează (face gri) zilele ocupate în calendar și weekend-urile
  dateFilter = (d: Date | null): boolean => {
    if (!d) return false;
    
    // Dezactivează sâmbăta (6) și duminica (0)
    const day = d.getDay();
    if (day === 0 || day === 6) return false;

    // Dezactivează zilele din mock data
    const isOccupied = this.occupiedDates.find(occupiedDate => 
      occupiedDate.getDate() === d.getDate() &&
      occupiedDate.getMonth() === d.getMonth() &&
      occupiedDate.getFullYear() === d.getFullYear()
    );

    return !isOccupied; // Dacă e ocupată, returnează false (disabled)
  };

  onDateSelected(date: Date | null) {
    this.selectedDate = date;
  }

  openBookingDialog() {
    if (!this.selectedDate) return;

    const dialogRef = this.dialog.open(BookingDialogComponent, {
      width: '450px',
      data: { date: this.selectedDate }
    });

    dialogRef.afterClosed().subscribe((result: unknown) => {
      if (result) {
        console.log('Cerere creată (MOCK):', result);
        alert('Cererea a fost trimisă către Secretariat cu succes!');
        this.selectedDate = null; // Resetăm selecția după trimitere
      }
    });
  }
}