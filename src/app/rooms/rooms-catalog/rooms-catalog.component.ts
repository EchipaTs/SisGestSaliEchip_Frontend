import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { USER_ROLE } from '../../models/enums';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { RoomsService } from '../../services/rooms.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractError } from '../../shared/http-error';
import { RoomFormDialogComponent } from '../room-form-dialog/room-form-dialog.component';
import { distinctBuildings, filterRooms, roomDisplayName } from '../room-filters';

/** Valoarea folosită pentru „Sala nouă” în modal. */
const NEW_ROOM = null;

/**
 * Catalogul de săli (KAN-20/21, KAN-23/24): carduri, căutare după cod,
 * filtre după clădire și capacitate. Adăugarea, editarea și ștergerea
 * sunt disponibile doar Secretariatului.
 */
@Component({
  selector: 'app-rooms-catalog',
  imports: [FormsModule, RouterLink, RoomFormDialogComponent, ConfirmDialogComponent],
  templateUrl: './rooms-catalog.component.html',
  styleUrl: './rooms-catalog.component.scss',
})
export class RoomsCatalogComponent implements OnInit {
  private roomsService = inject(RoomsService);
  private authService = inject(AuthService);

  readonly rooms = signal<Room[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly search = signal('');
  readonly building = signal('');
  readonly minCapacity = signal(0);

  /** undefined = modal închis, null = sală nouă, Room = sală editată. */
  readonly roomInForm = signal<Room | null | undefined>(undefined);
  readonly roomToDelete = signal<Room | null>(null);
  readonly isDeleting = signal(false);
  readonly deleteError = signal('');

  readonly canManage = computed(() => this.authService.hasRole(USER_ROLE.SECRETARIAT));
  readonly buildings = computed(() => distinctBuildings(this.rooms()));
  readonly maxCapacity = computed(() =>
    this.rooms().reduce((max, room) => Math.max(max, room.capacity), 0),
  );
  readonly filteredRooms = computed(() =>
    filterRooms(this.rooms(), {
      search: this.search(),
      building: this.building(),
      minCapacity: this.minCapacity(),
    }),
  );
  readonly hasActiveFilters = computed(
    () => this.search() !== '' || this.building() !== '' || this.minCapacity() > 0,
  );

  readonly displayName = roomDisplayName;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.roomsService.getAll().subscribe({
      next: (rooms) => {
        this.rooms.set(rooms);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(extractError(err));
        this.isLoading.set(false);
      },
    });
  }

  resetFilters(): void {
    this.search.set('');
    this.building.set('');
    this.minCapacity.set(0);
  }

  openCreate(): void {
    this.roomInForm.set(NEW_ROOM);
  }

  openEdit(room: Room): void {
    this.roomInForm.set(room);
  }

  closeForm(): void {
    this.roomInForm.set(undefined);
  }

  onRoomSaved(): void {
    this.closeForm();
    this.load();
  }

  askDelete(room: Room): void {
    this.deleteError.set('');
    this.roomToDelete.set(room);
  }

  cancelDelete(): void {
    if (!this.isDeleting()) {
      this.roomToDelete.set(null);
    }
  }

  confirmDelete(): void {
    const room = this.roomToDelete();
    if (!room) {
      return;
    }
    this.isDeleting.set(true);
    this.roomsService.delete(room.resourceId).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.roomToDelete.set(null);
        this.load();
      },
      error: (err: unknown) => {
        this.isDeleting.set(false);
        this.deleteError.set(extractError(err));
      },
    });
  }
}
