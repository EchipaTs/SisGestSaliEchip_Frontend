import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ExamRequest } from '../../models/exam-request.model';
import { Room } from '../../models/room.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { RoomsService } from '../../services/rooms.service';
import { UsersService } from '../../services/users.service';
import { AdminDashboardComponent } from './admin-dashboard.component';

const USERS: User[] = [
  { userId: 1, name: 'Maria Rusu', institutionalEmail: 'maria.rusu@usv.ro', role: 'secretariat' },
  { userId: 2, name: 'Ion Popescu', institutionalEmail: 'ion.popescu@usv.ro', role: 'teacher' },
  { userId: 3, name: 'Dan Lupu', institutionalEmail: 'dan.lupu@usv.ro', role: 'teacher' },
];

const ROOMS: Room[] = [
  {
    resourceId: 1,
    capacity: 40,
    building: 'C',
    resource: { resourceId: 1, name: 'C101', isActive: true },
  },
  {
    resourceId: 2,
    capacity: 100,
    building: 'D',
    resource: { resourceId: 2, name: 'D1', isActive: false },
  },
];

function examRequest(examRequestId: number, state: ExamRequest['state']): ExamRequest {
  return {
    examRequestId,
    groupLeaderUserId: 5,
    roomId: 1,
    subject: 'Ingineria Programelor',
    groupCode: '3141A',
    studentCount: 28,
    startTime: '2026-12-10T09:00:00',
    endTime: '2026-12-10T11:00:00',
    state,
    createdAt: '2026-11-19T08:00:00',
  };
}

const EXAM_REQUESTS: ExamRequest[] = [
  examRequest(1, 'pending'),
  examRequest(2, 'pending'),
  examRequest(3, 'approved'),
  examRequest(4, 'rejected'),
];

describe('AdminDashboardComponent', () => {
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let usersService: jasmine.SpyObj<UsersService>;
  let roomsService: jasmine.SpyObj<RoomsService>;
  let examRequestsService: jasmine.SpyObj<ExamRequestsService>;
  let element: HTMLElement;

  beforeEach(async () => {
    usersService = jasmine.createSpyObj<UsersService>('UsersService', ['getAll']);
    roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['getAll']);
    examRequestsService = jasmine.createSpyObj<ExamRequestsService>('ExamRequestsService', [
      'getAll',
    ]);
    usersService.getAll.and.returnValue(of(USERS));
    roomsService.getAll.and.returnValue(of(ROOMS));
    examRequestsService.getAll.and.returnValue(of(EXAM_REQUESTS));

    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        provideRouter([]),
        { provide: UsersService, useValue: usersService },
        { provide: RoomsService, useValue: roomsService },
        { provide: ExamRequestsService, useValue: examRequestsService },
        { provide: AuthService, useValue: { currentUser: signal(USERS[0]) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  function findCard(title: string): Element | undefined {
    return [...element.querySelectorAll('.summary-card')].find(
      (item) => item.querySelector('h2')?.textContent?.trim() === title,
    );
  }

  function total(title: string): string | undefined {
    return findCard(title)?.querySelector('.summary-total')?.textContent?.trim();
  }

  function rowValue(title: string, label: string): string | undefined {
    const row = [...(findCard(title)?.querySelectorAll('li') ?? [])].find((item) =>
      item.textContent?.includes(label),
    );
    return row?.querySelector('strong')?.textContent?.trim();
  }

  it('greets the logged-in administrator', () => {
    expect(element.querySelector('h1')?.textContent).toContain('Panou de administrare');
    expect(element.textContent).toContain('Bine ai venit, Maria Rusu.');
  });

  it('shows the number of users and how many have each role', () => {
    expect(total('Utilizatori')).toBe('3');
    expect(rowValue('Utilizatori', 'Cadru didactic')).toBe('2');
    expect(rowValue('Utilizatori', 'Secretariat')).toBe('1');
    expect(rowValue('Utilizatori', 'Șef de grupă')).toBe('0');
  });

  it('shows the rooms summary', () => {
    expect(total('Săli')).toBe('2');
    expect(rowValue('Săli', 'Active')).toBe('1');
    expect(rowValue('Săli', 'Inactive')).toBe('1');
    expect(rowValue('Săli', 'Clădiri')).toBe('2');
    expect(rowValue('Săli', 'Locuri în total')).toBe('140');
  });

  it('shows how many exam requests wait for an answer', () => {
    expect(total('Cereri de examen')).toBe('2');
    expect(rowValue('Cereri de examen', 'În așteptare')).toBe('2');
    expect(rowValue('Cereri de examen', 'Aprobate')).toBe('1');
    expect(rowValue('Cereri de examen', 'Respinse')).toBe('1');
  });

  it('links to the users, rooms and exam requests pages', () => {
    const links = [...element.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(links).toContain('/users');
    expect(links).toContain('/rooms');
    expect(links).toContain('/manage-requests');
  });

  it('shows the error and loads again on retry', () => {
    usersService.getAll.and.returnValue(
      throwError(() => new Error('Serviciul nu este disponibil.')),
    );
    fixture.componentInstance.load();
    fixture.detectChanges();

    expect(element.querySelector('.alert-error')?.textContent).toContain(
      'Serviciul nu este disponibil.',
    );
    expect(element.querySelector('.summary-grid')).toBeNull();

    usersService.getAll.and.returnValue(of(USERS));
    fixture.componentInstance.load();
    fixture.detectChanges();

    expect(element.querySelector('.alert-error')).toBeNull();
    expect(element.querySelector('.summary-grid')).not.toBeNull();
  });
});
