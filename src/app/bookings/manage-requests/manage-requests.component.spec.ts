import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ExamRequest } from '../../models/exam-request.model';
import { Room } from '../../models/room.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { RoomsService } from '../../services/rooms.service';
import { UsersService } from '../../services/users.service';
import { ManageRequestsComponent } from './manage-requests.component';

function request(overrides: Partial<ExamRequest>): ExamRequest {
  return {
    examRequestId: 1,
    groupLeaderUserId: 5,
    roomId: 3,
    subject: 'Ingineria Programelor',
    groupCode: '3141A',
    studentCount: 28,
    startTime: '2026-12-10T09:00:00',
    endTime: '2026-12-10T11:00:00',
    state: 'pending',
    createdAt: '2026-11-19T08:00:00',
    ...overrides,
  };
}

const ROOM: Room = {
  resourceId: 3,
  capacity: 60,
  building: 'C',
  resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
};

const LEADER: User = {
  userId: 5,
  name: 'Ana Pop',
  institutionalEmail: 'ana.pop@student.usv.ro',
  role: 'group_leader',
  groupCode: '3141A',
};

describe('ManageRequestsComponent', () => {
  let fixture: ComponentFixture<ManageRequestsComponent>;
  let component: ManageRequestsComponent;
  let element: HTMLElement;
  let examRequestsService: jasmine.SpyObj<ExamRequestsService>;

  async function setup(requests: ExamRequest[]): Promise<void> {
    examRequestsService = jasmine.createSpyObj<ExamRequestsService>('ExamRequestsService', [
      'getAll',
      'review',
    ]);
    examRequestsService.getAll.and.returnValue(of(requests));
    const roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['getAll']);
    roomsService.getAll.and.returnValue(of([ROOM]));
    const usersService = jasmine.createSpyObj<UsersService>('UsersService', ['getAll']);
    usersService.getAll.and.returnValue(of([LEADER]));

    await TestBed.configureTestingModule({
      imports: [ManageRequestsComponent],
      providers: [
        { provide: ExamRequestsService, useValue: examRequestsService },
        { provide: RoomsService, useValue: roomsService },
        { provide: UsersService, useValue: usersService },
        { provide: AuthService, useValue: { currentUser: () => ({ userId: 1 }) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageRequestsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  function buttonWithText(root: ParentNode, text: string): HTMLButtonElement | undefined {
    return Array.from(root.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === text,
    );
  }

  it('shows the pending requests with the room, the leader and the group', async () => {
    await setup([request({}), request({ examRequestId: 2, state: 'approved' })]);

    const rows = element.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    const text = rows[0].textContent ?? '';
    expect(text).toContain('Ingineria Programelor');
    expect(text).toContain('Grupa 3141A · 28 studenți');
    expect(text).toContain('Ana Pop');
    expect(text).toContain('C101');
    expect(text).toContain('10.12.2026, 09:00–11:00');
    expect(element.textContent).toContain('1 în așteptare');
  });

  it('can show all the requests, and only the pending ones have actions', async () => {
    await setup([
      request({}),
      request({ examRequestId: 2, state: 'rejected', comment: 'Sala este ocupată.' }),
    ]);

    buttonWithText(element, 'Toate')?.click();
    fixture.detectChanges();

    const rows = element.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].querySelectorAll('.actions button').length).toBe(2);
    expect(rows[1].querySelectorAll('.actions button').length).toBe(0);
    expect(rows[1].textContent).toContain('Respinsă');
    expect(rows[1].textContent).toContain('Sala este ocupată.');
  });

  it('says when nothing is waiting', async () => {
    await setup([request({ state: 'approved' })]);
    expect(element.textContent).toContain('Nu există cereri în așteptare.');
    expect(element.querySelector('table')).toBeNull();
  });

  it('opens the dialog to approve, then reloads the list after the review', async () => {
    await setup([request({})]);

    buttonWithText(element, 'Aprobă')?.click();
    fixture.detectChanges();
    const dialog = element.querySelector('app-request-review-dialog');
    expect(dialog?.textContent).toContain('Aprobi cererea?');

    examRequestsService.getAll.and.returnValue(of([request({ state: 'approved' })]));
    examRequestsService.review.and.returnValue(of(request({ state: 'approved' })));
    buttonWithText(dialog as HTMLElement, 'APROBĂ CEREREA')?.click();
    fixture.detectChanges();

    expect(examRequestsService.review).toHaveBeenCalledWith(1, {
      reviewedByUserId: 1,
      approve: true,
      comment: null,
    });
    expect(element.querySelector('app-request-review-dialog')).toBeNull();
    expect(element.textContent).toContain('Cererea a fost aprobată.');
    expect(examRequestsService.getAll).toHaveBeenCalledTimes(2);
    expect(element.textContent).toContain('Nu există cereri în așteptare.');
  });

  it('opens the dialog to reject and confirms it', async () => {
    await setup([request({})]);

    buttonWithText(element, 'Respinge')?.click();
    fixture.detectChanges();
    expect(element.querySelector('app-request-review-dialog')?.textContent).toContain(
      'Respingi cererea?',
    );

    component.onReviewed(false);
    fixture.detectChanges();
    expect(element.textContent).toContain('Cererea a fost respinsă.');
  });

  it('closes the dialog without reloading when the secretariat gives up', async () => {
    await setup([request({})]);

    buttonWithText(element, 'Aprobă')?.click();
    fixture.detectChanges();
    buttonWithText(element, 'Renunță')?.click();
    fixture.detectChanges();

    expect(element.querySelector('app-request-review-dialog')).toBeNull();
    expect(examRequestsService.getAll).toHaveBeenCalledTimes(1);
  });

  it('shows the error with a retry button', async () => {
    await setup([]);
    examRequestsService.getAll.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 0 })),
    );

    component.load();
    fixture.detectChanges();
    expect(element.textContent).toContain('Serverul nu răspunde.');

    examRequestsService.getAll.and.returnValue(of([request({})]));
    (element.querySelector('.alert-error + button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelectorAll('tbody tr').length).toBe(1);
  });
});
