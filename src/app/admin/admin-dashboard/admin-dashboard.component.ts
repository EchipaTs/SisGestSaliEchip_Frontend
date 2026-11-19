// Panoul de administrare: pagina cu care începe administratorul după autentificare
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { USER_ROLE_LABELS } from '../../models/enums';
import { ExamRequest } from '../../models/exam-request.model';
import { Room } from '../../models/room.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { RoomsService } from '../../services/rooms.service';
import { UsersService } from '../../services/users.service';
import { getErrorMessage } from '../../shared/error-message';
import { RoleBadgeComponent } from '../../shared/role-badge/role-badge.component';
import { countUsersByRole, summarizeExamRequests, summarizeRooms } from '../admin-stats';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, RoleBadgeComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  private usersService = inject(UsersService);
  private roomsService = inject(RoomsService);
  private examRequestsService = inject(ExamRequestsService);
  private authService = inject(AuthService);

  readonly users = signal<User[]>([]);
  readonly rooms = signal<Room[]>([]);
  readonly examRequests = signal<ExamRequest[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly adminName = computed(() => this.authService.currentUser()?.name ?? '');
  readonly roleLabels = USER_ROLE_LABELS;
  readonly usersByRole = computed(() => countUsersByRole(this.users()));
  readonly roomSummary = computed(() => summarizeRooms(this.rooms()));
  readonly requestSummary = computed(() => summarizeExamRequests(this.examRequests()));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    forkJoin({
      users: this.usersService.getAll(),
      rooms: this.roomsService.getAll(),
      examRequests: this.examRequestsService.getAll(),
    }).subscribe({
      next: ({ users, rooms, examRequests }) => {
        this.users.set(users);
        this.rooms.set(rooms);
        this.examRequests.set(examRequests);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isLoading.set(false);
      },
    });
  }
}
