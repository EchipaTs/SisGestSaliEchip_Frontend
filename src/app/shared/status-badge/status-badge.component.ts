// Eticheta colorată a stării unei rezervări sau cereri
import { Component, computed, input } from '@angular/core';
import { RESERVATION_STATUS_LABELS, ReservationStatus } from '../../models/enums';

@Component({
  selector: 'app-status-badge',
  template: `<span class="status-badge" [class]="'status-badge status-badge--' + status()">{{
    label()
  }}</span>`,
  styles: `
    .status-badge {
      display: inline-block;
      padding: 0.15rem 0.6rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      white-space: nowrap;
      background: #e5e7eb;
      color: #374151;
    }
    .status-badge--pending {
      background: #fef3c7;
      color: #92400e;
    }
    .status-badge--approved {
      background: #dcfce7;
      color: #166534;
    }
    .status-badge--rejected {
      background: #fee2e2;
      color: #991b1b;
    }
    .status-badge--finalized {
      background: #dbeafe;
      color: #1e40af;
    }
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<ReservationStatus>();
  readonly label = computed(() => RESERVATION_STATUS_LABELS[this.status()]);
}
