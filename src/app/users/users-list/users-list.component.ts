// Pagina de administrare a utilizatorilor
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { USER_ROLE, USER_ROLE_LABELS, USER_ROLE_VALUES, UserRole } from '../../models/enums';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { getErrorMessage } from '../../shared/error-message';
import { RoleBadgeComponent } from '../../shared/role-badge/role-badge.component';
import { normalizeText } from '../../shared/text';
import { ResetPasswordDialogComponent } from '../reset-password-dialog/reset-password-dialog.component';
import { UserFormDialogComponent } from '../user-form-dialog/user-form-dialog.component';

@Component({
  selector: 'app-users-list',
  imports: [
    FormsModule,
    RoleBadgeComponent,
    UserFormDialogComponent,
    ConfirmDialogComponent,
    ResetPasswordDialogComponent,
  ],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.scss',
})
export class UsersListComponent implements OnInit {
  private usersService = inject(UsersService);
  private authService = inject(AuthService);

  readonly users = signal<User[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly search = signal('');
  readonly roleFilter = signal<UserRole | ''>('');

  readonly userInForm = signal<User | null | undefined>(undefined);
  readonly userToDelete = signal<User | null>(null);
  readonly isDeleting = signal(false);
  readonly deleteError = signal('');

  readonly userForPasswordReset = signal<User | null>(null);
  readonly passwordChangedMessage = signal('');

  readonly roles = USER_ROLE_VALUES;
  readonly roleLabels = USER_ROLE_LABELS;
  readonly currentUserId = computed(() => this.authService.currentUser()?.userId ?? null);
  // Adminul poate crea doar conturi de secretariat; secretariatul păstrează accesul la toate rolurile
  readonly creatableRoles = computed(() =>
    this.authService.currentUser()?.role === USER_ROLE.ADMIN
      ? [USER_ROLE.SECRETARIAT]
      : USER_ROLE_VALUES,
  );
  // Doar adminul poate schimba parole, și nu pe ale altor administratori (doar pe a sa)
  readonly canChangePasswords = computed(
    () => this.authService.currentUser()?.role === USER_ROLE.ADMIN,
  );

  readonly filteredUsers = computed(() => {
    const search = normalizeText(this.search());
    const role = this.roleFilter();
    return this.users().filter(
      (user) =>
        (role === '' || user.role === role) &&
        (search === '' ||
          normalizeText(user.name).includes(search) ||
          user.institutionalEmail.toLowerCase().includes(search)),
    );
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.usersService.getAll().subscribe({
      next: (users) => {
        this.users.set([...users].sort((a, b) => a.name.localeCompare(b.name, 'ro')));
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isLoading.set(false);
      },
    });
  }

  isCurrentUser(user: User): boolean {
    return user.userId === this.currentUserId();
  }

  // Un admin nu poate schimba parola altui admin, dar își poate schimba propria
  canChangePassword(user: User): boolean {
    return this.canChangePasswords() && (user.role !== USER_ROLE.ADMIN || this.isCurrentUser(user));
  }

  askChangePassword(user: User): void {
    this.passwordChangedMessage.set('');
    this.userForPasswordReset.set(user);
  }

  closePasswordReset(): void {
    this.userForPasswordReset.set(null);
  }

  onPasswordChanged(): void {
    const user = this.userForPasswordReset();
    this.userForPasswordReset.set(null);
    this.passwordChangedMessage.set(
      user ? `Parola lui ${user.name} a fost schimbată.` : 'Parola a fost schimbată.',
    );
  }

  openCreate(): void {
    this.userInForm.set(null);
  }

  openEdit(user: User): void {
    this.userInForm.set(user);
  }

  closeForm(): void {
    this.userInForm.set(undefined);
  }

  onUserSaved(user: User): void {
    this.authService.refreshCurrentUser(user);
    this.closeForm();
    this.load();
  }

  askDelete(user: User): void {
    if (this.isCurrentUser(user)) {
      return;
    }
    this.deleteError.set('');
    this.userToDelete.set(user);
  }

  cancelDelete(): void {
    if (!this.isDeleting()) {
      this.userToDelete.set(null);
    }
  }

  confirmDelete(): void {
    const user = this.userToDelete();
    if (!user) {
      return;
    }
    this.isDeleting.set(true);
    this.usersService.delete(user.userId).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.userToDelete.set(null);
        this.load();
      },
      error: (err: unknown) => {
        this.isDeleting.set(false);
        this.deleteError.set(getErrorMessage(err));
      },
    });
  }
}
