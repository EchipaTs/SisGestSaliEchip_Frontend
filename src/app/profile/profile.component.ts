// Pagina de profil: datele utilizatorului autentificat și editarea lor
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  USER_ROLE,
  USER_ROLE_EXTRA_FIELD,
  USER_ROLE_EXTRA_FIELD_LABELS,
  USER_ROLE_LABELS,
} from '../models/enums';
import { User } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { RoleBadgeComponent } from '../shared/role-badge/role-badge.component';
import { UserFormDialogComponent } from '../users/user-form-dialog/user-form-dialog.component';
import { getRoleFieldValue } from '../users/role-fields';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, RoleBadgeComponent, UserFormDialogComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  private authService = inject(AuthService);

  readonly user = this.authService.currentUser;
  readonly isEditing = signal(false);
  readonly successMessage = signal('');

  readonly roleLabel = computed(() => {
    const user = this.user();
    return user ? USER_ROLE_LABELS[user.role] : '';
  });
  // Departament, birou sau cod grupă, după rolul utilizatorului; adminul nu are un asemenea câmp
  readonly roleDetailLabel = computed(() => {
    const user = this.user();
    if (!user) {
      return '';
    }
    const field = USER_ROLE_EXTRA_FIELD[user.role as keyof typeof USER_ROLE_EXTRA_FIELD];
    return field ? USER_ROLE_EXTRA_FIELD_LABELS[field] : '';
  });
  readonly roleDetailValue = computed(() => {
    const user = this.user();
    return user ? getRoleFieldValue(user) || '—' : '';
  });
  readonly bookingsLink = computed(() =>
    this.authService.role() === USER_ROLE.GROUP_LEADER
      ? 'Vezi cererile mele'
      : 'Vezi rezervările mele',
  );

  onSaved(user: User): void {
    this.authService.refreshCurrentUser(user);
    this.isEditing.set(false);
    this.successMessage.set('Profilul a fost actualizat.');
  }
}
