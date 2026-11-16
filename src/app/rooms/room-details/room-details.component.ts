import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { USER_ROLE } from '../../models/enums';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { RoomsService } from '../../services/rooms.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractError } from '../../shared/http-error';
import { RoomFormDialogComponent } from '../room-form-dialog/room-form-dialog.component';
import { roomDisplayName } from '../room-filters';

/**
 * Pagina de detalii a unei săli (KAN-26/27).
 * Fotografia, dotările și orarul nu există încă în API: secțiunile lor sunt pregătite
 * și afișează un mesaj până când backend-ul le expune.
 */
@Component({
  selector: 'app-room-details',
  imports: [RouterLink, RoomFormDialogComponent, ConfirmDialogComponent],
  templateUrl: './room-details.component.html',
  styleUrl: './room-details.component.scss',
})
export class RoomDetailsComponent {
  private roomsService = inject(RoomsService);
  private authService = inject(AuthService);
  private router = inject(Router);

  /** Parametrul :id din rută (legat automat prin withComponentInputBinding). */
  readonly id = input.required<string>();

  readonly room = signal<Room | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly isEditing = signal(false);
  readonly isConfirmingDelete = signal(false);
  readonly isDeleting = signal(false);
  readonly deleteError = signal('');

  readonly canManage = computed(() => this.authService.hasRole(USER_ROLE.SECRETARIAT));
  readonly name = computed(() => {
    const room = this.room();
    return room ? roomDisplayName(room) : '';
  });

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.load(id));
    });
  }

  load(rawId: string = this.id()): void {
    const id = Number(rawId);
    this.room.set(null);
    this.errorMessage.set('');

    if (!Number.isInteger(id) || id <= 0) {
      this.isLoading.set(false);
      this.errorMessage.set('Sala nu a fost găsită.');
      return;
    }

    this.isLoading.set(true);
    this.roomsService.getById(id).subscribe({
      next: (room) => {
        this.room.set(room);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(extractError(err));
        this.isLoading.set(false);
      },
    });
  }

  onRoomSaved(room: Room): void {
    this.isEditing.set(false);
    this.room.set(room);
  }

  askDelete(): void {
    this.deleteError.set('');
    this.isConfirmingDelete.set(true);
  }

  cancelDelete(): void {
    if (!this.isDeleting()) {
      this.isConfirmingDelete.set(false);
    }
  }

  confirmDelete(): void {
    const room = this.room();
    if (!room) {
      return;
    }
    this.isDeleting.set(true);
    this.roomsService.delete(room.resourceId).subscribe({
      next: () => {
        this.isDeleting.set(false);
        void this.router.navigate(['/rooms']);
      },
      error: (err: unknown) => {
        this.isDeleting.set(false);
        this.deleteError.set(extractError(err));
      },
    });
  }
}
