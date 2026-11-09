import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoomsService } from '../../services/rooms.service';
import { Resource, Room } from '../../models/room.model';

@Component({
  selector: 'app-rooms-list',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './rooms-list.component.html',
  styleUrl: './rooms-list.component.scss'
})
export class RoomsListComponent implements OnInit {
  private roomsService = inject(RoomsService);

  rooms: Room[] = [];
  errorMessage = '';
  editingId: number | null = null;
  editingResource: Resource | null = null;
  form = { name: '', building: '', capacity: 0 };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.roomsService.getAll().subscribe({
      next: rooms => (this.rooms = rooms),
      error: err => (this.errorMessage = this.extractError(err))
    });
  }

  save(): void {
    this.errorMessage = '';

    if (this.editingId === null) {
      this.roomsService.create({
        capacity: this.form.capacity,
        building: this.form.building,
        resource: { name: this.form.name }
      }).subscribe({
        next: () => { this.resetForm(); this.load(); },
        error: err => (this.errorMessage = this.extractError(err))
      });
    } else {
      this.roomsService.update(this.editingId, {
        resourceId: this.editingId,
        capacity: this.form.capacity,
        building: this.form.building,
        resource: { ...this.editingResource!, name: this.form.name }
      }).subscribe({
        next: () => { this.resetForm(); this.load(); },
        error: err => (this.errorMessage = this.extractError(err))
      });
    }
  }

  edit(room: Room): void {
    this.editingId = room.resourceId;
    this.editingResource = room.resource;
    this.form = {
      name: room.resource?.name ?? '',
      building: room.building,
      capacity: room.capacity
    };
  }

  remove(room: Room): void {
    if (!confirm(`Ștergi sala ${room.resource?.name ?? room.resourceId}?`)) return;

    this.roomsService.delete(room.resourceId).subscribe({
      next: () => this.load(),
      error: err => (this.errorMessage = this.extractError(err))
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  private resetForm(): void {
    this.editingId = null;
    this.editingResource = null;
    this.form = { name: '', building: '', capacity: 0 };
  }

  private extractError(err: any): string {
    return typeof err.error === 'string' ? err.error : 'A apărut o eroare la server.';
  }
}