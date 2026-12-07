// Eticheta colorată a rolului
import { Component, computed, input } from '@angular/core';
import { USER_ROLE_BADGES, UserRole } from '../../models/enums';

@Component({
  selector: 'app-role-badge',
  template: `<span class="role-badge" [class]="'role-badge role-badge--' + role()">{{
    text()
  }}</span>`,
  styles: `
    .role-badge {
      display: inline-block;
      padding: 0.15rem 0.6rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #fff;
      white-space: nowrap;
    }
    .role-badge--teacher {
      background: var(--color-role-teacher);
    }
    .role-badge--secretariat {
      background: var(--color-role-secretariat);
    }
    .role-badge--group_leader {
      background: var(--color-role-group-leader);
    }
    .role-badge--admin {
      background: var(--color-role-admin);
    }
  `,
})
export class RoleBadgeComponent {
  readonly role = input.required<UserRole>();
  readonly text = computed(() => `[${USER_ROLE_BADGES[this.role()]}]`);
}
