// Fereastra de adăugare și editare a unui utilizator
import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import {
  USER_ROLE_EXTRA_FIELD,
  USER_ROLE_EXTRA_FIELD_LABELS,
  USER_ROLE_LABELS,
  USER_ROLE_VALUES,
  UserRole,
  isUserRole,
} from '../../models/enums';
import { User } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { getErrorMessage } from '../../shared/error-message';
import { institutionalEmailValidator, notBlankValidator } from '../../shared/validators';
import { buildRoleFields, getRoleFieldValue } from '../role-fields';

const MAX_NAME_LENGTH = 100;
const MIN_PASSWORD_LENGTH = 8;

@Component({
  selector: 'app-user-form-dialog',
  imports: [ReactiveFormsModule],
  host: { '(document:keydown.escape)': 'cancel()' },
  templateUrl: './user-form-dialog.component.html',
})
export class UserFormDialogComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private usersService = inject(UsersService);

  readonly user = input<User | null>(null);
  readonly lockRole = input(false);
  // Rolurile afișate în listă la crearea unui cont nou (ex. adminul poate crea doar secretariat).
  // La editare se afișează mereu toate rolurile, ca rolul curent al userului să fie mereu o opțiune validă.
  readonly allowedRoles = input<readonly UserRole[]>(USER_ROLE_VALUES);

  readonly saved = output<User>();
  readonly cancelled = output<void>();

  readonly isEditMode = computed(() => this.user() !== null);
  readonly errorMessage = signal('');
  readonly isSaving = signal(false);
  readonly selectedRole = signal<UserRole | ''>('');

  readonly roles = computed(() => (this.isEditMode() ? USER_ROLE_VALUES : this.allowedRoles()));
  readonly roleLabels = USER_ROLE_LABELS;
  readonly maxNameLength = MAX_NAME_LENGTH;
  readonly minPasswordLength = MIN_PASSWORD_LENGTH;

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(MAX_NAME_LENGTH)]],
    institutionalEmail: ['', [Validators.required, institutionalEmailValidator]],
    password: ['', [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)]],
    role: this.formBuilder.nonNullable.control<UserRole | ''>('', Validators.required),
    roleDetail: ['', notBlankValidator],
  });

  // Eticheta câmpului suplimentar: departament, birou sau cod grupă, după rolul ales.
  // Adminul nu are câmp suplimentar, deci pentru el eticheta rămâne goală.
  readonly roleDetailLabel = computed(() => {
    const role = this.selectedRole();
    if (!isUserRole(role)) {
      return '';
    }
    const field = USER_ROLE_EXTRA_FIELD[role as keyof typeof USER_ROLE_EXTRA_FIELD];
    return field ? USER_ROLE_EXTRA_FIELD_LABELS[field] : '';
  });

  constructor() {
    this.form.controls.role.valueChanges.pipe(takeUntilDestroyed()).subscribe((role) => {
      this.selectedRole.set(role);
      this.form.controls.roleDetail.reset(this.initialRoleDetail(role));
      // Adminul nu are câmp suplimentar, deci controlul nu mai trebuie să fie obligatoriu doar pentru el;
      // pentru orice alt rol (inclusiv cel neales încă) câmpul rămâne obligatoriu, ca înainte.
      const roleDetailControl = this.form.controls.roleDetail;
      roleDetailControl.setValidators(role === 'admin' ? [] : [notBlankValidator]);
      roleDetailControl.updateValueAndValidity();
    });
  }

  ngOnInit(): void {
    const user = this.user();
    if (user) {
      this.form.patchValue({
        name: user.name,
        institutionalEmail: user.institutionalEmail,
        role: user.role,
      });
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
        this.errorMessage.set(getErrorMessage(err));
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
    const roleFields = buildRoleFields(role, value.roleDetail.trim());
    const user = this.user();

    if (user === null) {
      return this.usersService.create({
        name,
        institutionalEmail,
        password: value.password,
        ...roleFields,
      });
    }
    return this.usersService.update(user.userId, { name, institutionalEmail, ...roleFields });
  }

  // La editare, rolul inițial își păstrează valoarea; la un rol nou câmpul începe gol
  private initialRoleDetail(role: UserRole | ''): string {
    const user = this.user();
    return user !== null && user.role === role ? getRoleFieldValue(user) : '';
  }
}
