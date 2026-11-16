import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { USER_ROLE_LABELS, USER_ROLE_VALUES, UserRole, isUserRole } from '../../models/enums';
import { User } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { extractError } from '../../shared/http-error';
import { institutionalEmailValidator } from '../../shared/validators';

const MAX_NAME_LENGTH = 100;
const MIN_PASSWORD_LENGTH = 8;

/**
 * Modal pentru adăugarea și editarea unui utilizator (KAN-15).
 * Validările urmează regulile backend-ului: email @usv.ro / @student.usv.ro,
 * parolă de minimum 8 caractere (doar la creare) și rol din lista fixă.
 */
@Component({
  selector: 'app-user-form-dialog',
  imports: [ReactiveFormsModule],
  host: { '(document:keydown.escape)': 'cancel()' },
  templateUrl: './user-form-dialog.component.html',
})
export class UserFormDialogComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private usersService = inject(UsersService);

  /** Utilizatorul editat; null înseamnă adăugarea unui utilizator nou. */
  readonly user = input<User | null>(null);
  /** Rolul propriului cont nu se poate schimba, ca Secretariatul să nu-și piardă accesul. */
  readonly lockRole = input(false);

  readonly saved = output<User>();
  readonly cancelled = output<void>();

  readonly isEditMode = computed(() => this.user() !== null);
  readonly errorMessage = signal('');
  readonly isSaving = signal(false);

  readonly roles = USER_ROLE_VALUES;
  readonly roleLabels = USER_ROLE_LABELS;
  readonly maxNameLength = MAX_NAME_LENGTH;
  readonly minPasswordLength = MIN_PASSWORD_LENGTH;

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(MAX_NAME_LENGTH)]],
    institutionalEmail: ['', [Validators.required, institutionalEmailValidator]],
    password: ['', [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)]],
    role: this.formBuilder.nonNullable.control<UserRole | ''>('', Validators.required),
  });

  ngOnInit(): void {
    const user = this.user();
    if (user) {
      this.form.patchValue({
        name: user.name,
        institutionalEmail: user.institutionalEmail,
        role: user.role,
      });
      // Parola nu se trimite la actualizare.
      this.form.controls.password.disable();
    }
    if (this.lockRole()) {
      this.form.controls.role.disable();
    }
  }

  save(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const role = this.form.getRawValue().role;
    if (!isUserRole(role)) {
      this.form.controls.role.markAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.buildRequest(role).subscribe({
      next: (user) => {
        this.isSaving.set(false);
        this.saved.emit(user);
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

  private buildRequest(role: UserRole): Observable<User> {
    const value = this.form.getRawValue();
    const name = value.name.trim();
    const institutionalEmail = value.institutionalEmail.trim().toLowerCase();
    const user = this.user();

    if (user === null) {
      return this.usersService.create({
        name,
        institutionalEmail,
        password: value.password,
        role,
      });
    }
    return this.usersService.update(user.userId, { name, institutionalEmail, role });
  }
}
