// Calendarul unei săli: rezervările săptămânii și butonul de rezervare
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { USER_ROLE } from '../../models/enums';
import { Reservation } from '../../models/reservation.model';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { ReservationsService } from '../../services/reservations.service';
import { RoomsService } from '../../services/rooms.service';
import { getErrorMessage } from '../../shared/error-message';
import { parseId } from '../../shared/parse-id';
import { roomDisplayName } from '../../rooms/room-filters';
import { BookingDialogComponent, BookingMode } from '../booking-dialog/booking-dialog.component';
import {
  addDays,
  formatDate,
  formatDayName,
  isSameDay,
  startOfWeek,
  toLocalIsoString,
} from '../booking-dates';
import { buildWeek } from '../calendar-week';

@Component({
  selector: 'app-room-calendar',
  imports: [RouterLink, BookingDialogComponent],
  templateUrl: './room-calendar.component.html',
  styleUrl: './room-calendar.component.scss',
})
export class RoomCalendarComponent {
  private roomsService = inject(RoomsService);
  private reservationsService = inject(ReservationsService);
  private authService = inject(AuthService);
  private reservationsRequest: Subscription | null = null;

  readonly id = input.required<string>();

  readonly room = signal<Room | null>(null);
  readonly reservations = signal<Reservation[]>([]);
  readonly weekStart = signal(startOfWeek(new Date()));
  readonly isLoadingRoom = signal(true);
  readonly isLoadingWeek = signal(false);
  readonly roomError = signal('');
  readonly weekError = signal('');
  readonly successMessage = signal('');
  readonly isBooking = signal(false);

  readonly roomId = computed(() => parseId(this.id()));
  readonly roomName = computed(() => {
    const room = this.room();
    return room ? roomDisplayName(room) : '';
  });
  readonly isActive = computed(() => this.room()?.resource?.isActive !== false);

  // Profesorii și secretariatul rezervă direct; șeful de grupă trimite o cerere de examen
  readonly bookingMode = computed<BookingMode | null>(() => {
    switch (this.authService.role()) {
      case USER_ROLE.TEACHER:
      case USER_ROLE.SECRETARIAT:
        return 'direct';
      case USER_ROLE.GROUP_LEADER:
        return 'exam';
      default:
        return null;
    }
  });
  readonly bookingLabel = computed(() =>
    this.bookingMode() === 'exam' ? 'Cere sala pentru examen' : 'Rezervă sala',
  );

  readonly days = computed(() =>
    buildWeek(this.weekStart(), this.reservations()).map((day) => ({
      ...day,
      name: formatDayName(day.date),
      label: formatDate(day.date),
      isToday: isSameDay(day.date, new Date()),
    })),
  );
  readonly weekLabel = computed(
    () => `${formatDate(this.weekStart())} – ${formatDate(addDays(this.weekStart(), 6))}`,
  );

  constructor() {
    effect(() => {
      const id = this.roomId();
      untracked(() => this.loadRoom(id));
    });
    effect(() => {
      const id = this.roomId();
      const weekStart = this.weekStart();
      untracked(() => this.loadWeek(id, weekStart));
    });
  }

  loadRoom(id: number | null = this.roomId()): void {
    this.room.set(null);
    this.roomError.set('');

    if (id === null) {
      this.isLoadingRoom.set(false);
      this.roomError.set('Sala nu a fost găsită.');
      return;
    }

    this.isLoadingRoom.set(true);
    this.roomsService.getById(id).subscribe({
      next: (room) => {
        this.room.set(room);
        this.isLoadingRoom.set(false);
      },
      error: (err: unknown) => {
        this.roomError.set(getErrorMessage(err));
        this.isLoadingRoom.set(false);
      },
    });
  }

  loadWeek(id: number | null = this.roomId(), weekStart: Date = this.weekStart()): void {
    this.reservationsRequest?.unsubscribe();
    this.reservations.set([]);
    this.weekError.set('');
    if (id === null) {
      return;
    }

    this.isLoadingWeek.set(true);
    this.reservationsRequest = this.reservationsService
      .search({
        roomId: id,
        from: toLocalIsoString(weekStart),
        to: toLocalIsoString(addDays(weekStart, 7)),
      })
      .subscribe({
        next: (reservations) => {
          this.reservations.set(reservations);
          this.isLoadingWeek.set(false);
        },
        error: (err: unknown) => {
          this.weekError.set(getErrorMessage(err));
          this.isLoadingWeek.set(false);
        },
      });
  }

  moveWeek(weeks: number): void {
    this.weekStart.update((start) => addDays(start, weeks * 7));
  }

  goToCurrentWeek(): void {
    this.weekStart.set(startOfWeek(new Date()));
  }

  onBooked(): void {
    const mode = this.bookingMode();
    this.isBooking.set(false);
    this.successMessage.set(
      mode === 'exam'
        ? 'Cererea a fost trimisă. Secretariatul o va analiza.'
        : 'Rezervarea a fost creată.',
    );
    this.loadWeek();
  }
}
