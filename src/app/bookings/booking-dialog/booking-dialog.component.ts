// Fereastra de rezervare a unei săli: rezervare directă sau cerere de examen
import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, map } from 'rxjs';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { ReservationsService } from '../../services/reservations.service';
import { getErrorMessage } from '../../shared/error-message';
import { integerValidator, notBlankValidator } from '../../shared/validators';
import {
  combineDateAndTime,
  getIntervalError,
  toDateInputValue,
  toLocalIsoString,
} from '../booking-dates';

export type BookingMode = 'direct' | 'exam';

const MAX_REASON_LENGTH = 500;

@Component({
  selector: 'app-booking-dialog',
  imports: [ReactiveFormsModule],
  host: { '(document:keydown.escape)': 'cancel()' },
  templateUrl: './booking-dialog.component.html',
})
export class BookingDialogComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);
  private reservationsService = inject(ReservationsService);
  private examRequestsService = inject(ExamRequestsService);

  readonly room = input.required<Room>();
  readonly mode = input.required<BookingMode>();

  readonly saved = output<void>();
  readonly cancelled = output<void>();

  readonly isExam = computed(() => this.mode() === 'exam');
  readonly isSaving = signal(false);
  readonly intervalError = signal('');
  readonly errorMessage = signal('');
  readonly maxReasonLength = MAX_REASON_LENGTH;

  readonly form = this.formBuilder.nonNullable.group({
    date: [toDateInputValue(new Date()), Validators.required],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required],
    reason: ['', Validators.maxLength(MAX_REASON_LENGTH)],
    subject: [''],
    groupCode: [''],
    studentCount: [1],
  });

  // Câmpurile cererii de examen sunt obligatorii doar în acest mod
  ngOnInit(): void {
    if (!this.isExam()) {
      return;
    }
    const controls = this.form.controls;
    controls.subject.setValidators(notBlankValidator);
    controls.groupCode.setValidators(notBlankValidator);
    controls.studentCount.setValidators([
      Validators.required,
      integerValidator,
      Validators.min(1),
      Validators.max(this.room().capacity),
    ]);
    controls.groupCode.setValue(this.authService.currentUser()?.groupCode ?? '');
  }

  save(): void {
    this.errorMessage.set('');
    this.intervalError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const start = combineDateAndTime(value.date, value.startTime);
    const end = combineDateAndTime(value.date, value.endTime);
    const error = getIntervalError(start, end, new Date());
    if (error !== null || start === null || end === null) {
      this.intervalError.set(error ?? '');
      return;
    }

    const user = this.authService.currentUser();
    if (user === null) {
      this.errorMessage.set('Sesiunea a expirat. Autentifică-te din nou.');
      return;
    }

    this.isSaving.set(true);
    this.send(user.userId, start, end).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saved.emit();
      },
      error: (err: unknown) => {
        this.isSaving.set(false);
        this.errorMessage.set(getErrorMessage(err));
      },
    });
  }

  cancel(): void {
    if (!this.isSaving()) {
      this.cancelled.emit();
    }
  }

  private send(userId: number, start: Date, end: Date): Observable<unknown> {
    const value = this.form.getRawValue();
    const startTime = toLocalIsoString(start);
    const endTime = toLocalIsoString(end);
    const roomId = this.room().resourceId;

    if (this.isExam()) {
      return this.examRequestsService
        .create({
          groupLeaderUserId: userId,
          roomId,
          subject: value.subject.trim(),
          groupCode: value.groupCode.trim(),
          studentCount: value.studentCount,
          startTime,
          endTime,
        })
        .pipe(map(() => undefined));
    }
    return this.reservationsService
      .create({
        resourceId: roomId,
        userId,
        startTime,
        endTime,
        reason: value.reason.trim() || null,
      })
      .pipe(map(() => undefined));
  }
}
