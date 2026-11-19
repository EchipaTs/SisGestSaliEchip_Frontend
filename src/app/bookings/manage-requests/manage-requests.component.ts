// Pagina secretariatului: cererile de examen primite de la șefii de grupă
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { RoomsService } from '../../services/rooms.service';
import { UsersService } from '../../services/users.service';
import { getErrorMessage } from '../../shared/error-message';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { RequestReviewDialogComponent } from '../request-review-dialog/request-review-dialog.component';
import { RequestRow, buildRequestRows, filterRequestRows } from '../request-rows';

interface Review {
  row: RequestRow;
  approve: boolean;
}

@Component({
  selector: 'app-manage-requests',
  imports: [StatusBadgeComponent, RequestReviewDialogComponent],
  templateUrl: './manage-requests.component.html',
  styleUrl: './manage-requests.component.scss',
})
export class ManageRequestsComponent implements OnInit {
  private examRequestsService = inject(ExamRequestsService);
  private roomsService = inject(RoomsService);
  private usersService = inject(UsersService);

  readonly allRows = signal<RequestRow[]>([]);
  readonly onlyPending = signal(true);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly review = signal<Review | null>(null);

  readonly rows = computed(() => filterRequestRows(this.allRows(), this.onlyPending()));
  readonly pendingCount = computed(() => this.allRows().filter((row) => row.isPending).length);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    forkJoin({
      requests: this.examRequestsService.getAll(),
      rooms: this.roomsService.getAll(),
      users: this.usersService.getAll(),
    }).subscribe({
      next: ({ requests, rooms, users }) => {
        this.allRows.set(buildRequestRows(requests, rooms, users));
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isLoading.set(false);
      },
    });
  }

  askReview(row: RequestRow, approve: boolean): void {
    this.review.set({ row, approve });
  }

  onReviewed(approved: boolean): void {
    this.review.set(null);
    this.successMessage.set(approved ? 'Cererea a fost aprobată.' : 'Cererea a fost respinsă.');
    this.load();
  }
}
