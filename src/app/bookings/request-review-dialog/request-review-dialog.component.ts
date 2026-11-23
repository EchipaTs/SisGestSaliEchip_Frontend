// Fereastra în care secretariatul aprobă sau respinge o cerere de examen
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ExamRequest } from '../../models/exam-request.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { getErrorMessage } from '../../shared/error-message';
import { notBlankValidator } from '../../shared/validators';
import { RequestRow } from '../request-rows';

const MAX_COMMENT_LENGTH = 500;

@Component({
  selector: 'app-request-review-dialog',
  imports: [ReactiveFormsModule],
  host: { '(document:keydown.escape)': 'cancel()' },
  templateUrl: './request-review-dialog.component.html',
})
export class RequestReviewDialogComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);
  private examRequestsService = inject(ExamRequestsService);

  readonly row = input.required<RequestRow>();
  readonly approve = input.required<boolean>();

  readonly reviewed = output<ExamRequest>();
  readonly cancelled = output<void>();

  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly maxCommentLength = MAX_COMMENT_LENGTH;

  readonly form = this.formBuilder.nonNullable.group({
    comment: ['', Validators.maxLength(MAX_COMMENT_LENGTH)],
  });

  // La respingere, solicitantul trebuie să afle motivul
  ngOnInit(): void {
    if (!this.approve()) {
      this.form.controls.comment.addValidators(notBlankValidator);
    }
  }

  save(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const reviewer = this.authService.currentUser();
    if (reviewer === null) {
      this.errorMessage.set('Sesiunea a expirat. Autentifică-te din nou.');
      return;
    }

    this.isSaving.set(true);
    this.examRequestsService
      .review(this.row().request.examRequestId, {
        reviewedByUserId: reviewer.userId,
        approve: this.approve(),
        comment: this.form.controls.comment.value.trim() || null,
      })
      .subscribe({
        next: (request) => {
          this.isSaving.set(false);
          this.reviewed.emit(request);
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
}
