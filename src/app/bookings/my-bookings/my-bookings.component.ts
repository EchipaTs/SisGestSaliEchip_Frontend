// Pagina „Rezervările mele”: rezervările profesorului sau cererile de examen ale șefului de grupă
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin, map } from 'rxjs';
import { USER_ROLE } from '../../models/enums';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { ReservationsService } from '../../services/reservations.service';
import { RoomsService } from '../../services/rooms.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { getErrorMessage } from '../../shared/error-message';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import {
  BookingRow,
  examRequestToRow,
  reservationToRow,
  roomNamesById,
  sortRows,
} from '../booking-rows';

@Component({
  selector: 'app-my-bookings',
  imports: [RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.scss',
})
export class MyBookingsComponent implements OnInit {
  private authService = inject(AuthService);
  private reservationsService = inject(ReservationsService);
  private examRequestsService = inject(ExamRequestsService);
  private roomsService = inject(RoomsService);

  readonly rows = signal<BookingRow[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly rowToCancel = signal<BookingRow | null>(null);
  readonly isCancelling = signal(false);
  readonly cancelError = signal('');

  readonly isGroupLeader = computed(() => this.authService.role() === USER_ROLE.GROUP_LEADER);
  readonly title = computed(() => (this.isGroupLeader() ? 'Cererile mele' : 'Rezervările mele'));
  readonly emptyMessage = computed(() =>
    this.isGroupLeader() ? 'Nu ai trimis nicio cerere.' : 'Nu ai nicio rezervare.',
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const user = this.authService.currentUser();
    if (user === null) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    const rows$ =
      user.role === USER_ROLE.GROUP_LEADER
        ? this.loadExamRequests(user.userId)
        : this.loadReservations(user.userId);

    rows$.subscribe({
      next: (rows) => {
        this.rows.set(sortRows(rows));
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isLoading.set(false);
      },
    });
  }

  askCancel(row: BookingRow): void {
    this.cancelError.set('');
    this.rowToCancel.set(row);
  }

  closeCancelDialog(): void {
    if (!this.isCancelling()) {
      this.rowToCancel.set(null);
    }
  }

  confirmCancel(): void {
    const id = this.rowToCancel()?.cancellableId;
    if (id === null || id === undefined) {
      return;
    }

    this.isCancelling.set(true);
    this.reservationsService.cancel(id).subscribe({
      next: () => {
        this.isCancelling.set(false);
        this.rowToCancel.set(null);
        this.successMessage.set('Rezervarea a fost anulată.');
        this.load();
      },
      error: (err: unknown) => {
        this.isCancelling.set(false);
        this.cancelError.set(getErrorMessage(err));
      },
    });
  }

  private loadReservations(userId: number): Observable<BookingRow[]> {
    const now = new Date();
    return this.reservationsService
      .search({ userId })
      .pipe(map((reservations) => reservations.map((r) => reservationToRow(r, now))));
  }

  private loadExamRequests(userId: number): Observable<BookingRow[]> {
    return forkJoin({
      requests: this.examRequestsService.getAll(),
      rooms: this.roomsService.getAll(),
    }).pipe(
      map(({ requests, rooms }) => {
        const roomNames = roomNamesById(rooms);
        return requests
          .filter((request) => request.groupLeaderUserId === userId)
          .map((request) =>
            examRequestToRow(request, roomNames.get(request.roomId) ?? `Sala #${request.roomId}`),
          );
      }),
    );
  }
}
