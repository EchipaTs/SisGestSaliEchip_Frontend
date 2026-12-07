// Bara de navigare cu meniul pe roluri
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { USER_ROLE, USER_ROLE_VALUES, UserRole } from '../../models/enums';
import { AuthService } from '../../services/auth.service';
import { RoleBadgeComponent } from '../../shared/role-badge/role-badge.component';

interface NavItem {
  label: string;
  route: string;
  roles: readonly UserRole[];
}

// Adminul are acces peste tot, deci vede tot ce vede secretariatul (plus ce vede orice alt rol)
const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Panou', route: '/admin', roles: [USER_ROLE.SECRETARIAT, USER_ROLE.ADMIN] },
  { label: 'Săli', route: '/rooms', roles: USER_ROLE_VALUES },
  {
    label: 'Rezervările mele',
    route: '/my-bookings',
    roles: [USER_ROLE.TEACHER, USER_ROLE.SECRETARIAT, USER_ROLE.ADMIN],
  },
  { label: 'Cererile mele', route: '/my-bookings', roles: [USER_ROLE.GROUP_LEADER] },
  {
    label: 'Cereri examen',
    route: '/manage-requests',
    roles: [USER_ROLE.SECRETARIAT, USER_ROLE.ADMIN],
  },
  { label: 'Utilizatori', route: '/users', roles: [USER_ROLE.SECRETARIAT, USER_ROLE.ADMIN] },
  {
    label: 'Statistici ocupare',
    route: '/occupancy-stats',
    roles: [USER_ROLE.SECRETARIAT, USER_ROLE.ADMIN],
  },
  {
    label: 'Sincronizare orar',
    route: '/schedule-sync',
    roles: [USER_ROLE.SECRETARIAT, USER_ROLE.ADMIN],
  },
];

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, RoleBadgeComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly currentUser = this.authService.currentUser;

  readonly navItems = computed(() => {
    const role = this.authService.role();
    return role === null ? [] : NAV_ITEMS.filter((item) => item.roles.includes(role));
  });

  readonly initials = computed(() => {
    const name = this.currentUser()?.name ?? '';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  });

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}
