import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Resource, Room } from '../../models/room.model';
import { RoomsService } from '../../services/rooms.service';
import { extractError } from '../../shared/http-error';
import { integerValidator } from '../../shared/validators';

const MAX_NAME_LENGTH = 100;

/**
 * Modal pentru adăugarea și editarea unei săli (doar pentru Secretariat).
 * Contractul API: la PUT se trimite tot obiectul `resource`, iar backend-ul actualizează
 * doar capacitatea și clădirea, deci denumirea și descrierea sunt blocate la editare.
 */
@Component({
  selector: 'app-room-form-dialog',
  imports: [ReactiveFormsModule],
  host: { '(document:keydown.escape)': 'cancel()' },
  templateUrl: './room-form-dialog.component.html',
})
export class RoomFormDialogComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private roomsService = inject(RoomsService);

  /** Sala editată; null înseamnă adăugarea unei săli noi. */
  readonly room = input<Room | null>(null);

  readonly saved = output<Room>();
  readonly cancelled = output<void>();

  readonly isEditMode = computed(() => this.room() !== null);
  readonly errorMessage = signal('');
  readonly isSaving = signal(false);
  readonly maxNameLength = MAX_NAME_LENGTH;

  readonly form = this.formBuilder.group({
    name: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(MAX_NAME_LENGTH),
    ]),
    building: this.formBuilder.nonNullable.control('', Validators.required),
    capacity: this.formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      integerValidator,
    ]),
    description: this.formBuilder.nonNullable.control(''),
  });

  ngOnInit(): void {
    const room = this.room();
    if (room) {
      this.form.setValue({
        name: room.resource?.name ?? '',
        building: room.building,
        capacity: room.capacity,
        description: room.resource?.description ?? '',
      });
      this.form.controls.name.disable();
      this.form.controls.description.disable();
    }
  }

  save(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.buildRequest().subscribe({
      next: (room) => {
        this.isSaving.set(false);
        this.saved.emit(room);
      },
      error: (err: unknown) => {
        this.isSaving.set(false);
        this.errorMessage.set(extractError(err));
      },
    });
  }

  cancel(): void {
    if (!this.isSaving()) {
      this.cancelled.emit();
    }
  }

  private buildRequest(): Observable<Room> {
    const value = this.form.getRawValue();
    const building = value.building.trim();
    const capacity = value.capacity ?? 0;
    const room = this.room();

    if (room === null) {
      const description = value.description.trim();
      return this.roomsService.create({
        capacity,
        building,
        resource: { name: value.name.trim(), description: description === '' ? null : description },
      });
    }

    const resource: Resource = room.resource ?? {
      resourceId: room.resourceId,
      name: value.name,
      description: null,
      isActive: true,
    };
    return this.roomsService.update(room.resourceId, {
      resourceId: room.resourceId,
      capacity,
      building,
      resource,
    });
  }
}
