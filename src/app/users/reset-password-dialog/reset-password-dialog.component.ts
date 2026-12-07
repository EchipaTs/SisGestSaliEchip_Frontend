// Fereastra prin care adminul schimbă parola unui utilizator (sau pe a sa)
import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { getErrorMessage } from '../../shared/error-message';

const MIN_PASSWORD_LENGTH = 8;

@Component({
  selector: 'app-reset-password-dialog',
  imports: [ReactiveFormsModule],
  host: { '(document:keydown.escape)': 'cancel()' },
  templateUrl: './reset-password-dialog.component.html',
})
export class ResetPasswordDialogComponent {
  private formBuilder = inject(FormBuilder);
  private usersService = inject(UsersService);
  private authService = inject(AuthService);

  readonly user = input.required<User>();

  readonly changed = output<void>();
  readonly cancelled = output<void>();

  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly minPasswordLength = MIN_PASSWORD_LENGTH;

  readonly form = this.formBuilder.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)]],
  });

  save(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Backend-ul identifică adminul după acest id, trimis în corpul cererii (nu avem încă JWT)
    const requestedByUserId = this.authService.currentUser()?.userId;
    if (requestedByUserId === undefined) {
      return;
    }

    this.isSaving.set(true);
    this.usersService
      .changePassword(this.user().userId, {
        requestedByUserId,
        newPassword: this.form.getRawValue().newPassword,
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.changed.emit();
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
