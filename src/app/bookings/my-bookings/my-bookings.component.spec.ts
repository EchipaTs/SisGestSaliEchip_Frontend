import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ExamRequest } from '../../models/exam-request.model';
import { Reservation } from '../../models/reservation.model';
import { Room } from '../../models/room.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { ReservationsService } from '../../services/reservations.service';
import { RoomsService } from '../../services/rooms.service';
import { addDays, toLocalIsoString } from '../booking-dates';
import { MyBookingsComponent } from './my-bookings.component';

const TEACHER: User = {
  userId: 2,
  name: 'Ion Popescu',
  institutionalEmail: 'ion.popescu@usv.ro',
  role: 'teacher',
  department: 'Informatică',
};

const LEADER: User = {
  userId: 5,
  name: 'Ana Pop',
  institutionalEmail: 'ana.pop@student.usv.ro',
  role: 'group_leader',
  groupCode: '3141A',
};

const ROOM: Room = {
  resourceId: 3,
  capacity: 60,
  building: 'C',
  resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
};

function inDays(days: number, hour: number): string {
  const day = addDays(new Date(), days);
  return toLocalIsoString(new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour));
}

function reservation(overrides: Partial<Reservation>): Reservation {
  return {
    reservationId: 7,
    resourceId: 3,
    roomName: 'C101',
    userId: 2,
    userName: 'Ion Popescu',
    startTime: inDays(3, 10),
    endTime: inDays(3, 12),
    type: 'direct',
    status: 'approved',
    reason: 'Laborator',
    ...overrides,
  };
}

function examRequest(overrides: Partial<ExamRequest>): ExamRequest {
  return {
    examRequestId: 4,
    groupLeaderUserId: 5,
    roomId: 3,
    subject: 'Ingineria Programelor',
    groupCode: '3141A',
    studentCount: 28,
    startTime: inDays(10, 9),
    endTime: inDays(10, 11),
    state: 'pending',
    createdAt: inDays(0, 8),
    ...overrides,
  };
}

describe('MyBookingsComponent', () => {
  let fixture: ComponentFixture<MyBookingsComponent>;
  let component: MyBookingsComponent;
  let element: HTMLElement;
  let reservationsService: jasmine.SpyObj<ReservationsService>;
  let examRequestsService: jasmine.SpyObj<ExamRequestsService>;
  let roomsService: jasmine.SpyObj<RoomsService>;

  async function setup(user: User, reservations: Reservation[] = [], requests: ExamRequest[] = []) {
    reservationsService = jasmine.createSpyObj<ReservationsService>('ReservationsService', [
      'search',
      'cancel',
    ]);
    examRequestsService = jasmine.createSpyObj<ExamRequestsService>('ExamRequestsService', [
      'getAll',
    ]);
    roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['getAll']);
    reservationsService.search.and.returnValue(of(reservations));
    reservationsService.cancel.and.returnValue(of(undefined));
    examRequestsService.getAll.and.returnValue(of(requests));
    roomsService.getAll.and.returnValue(of([ROOM]));

    await TestBed.configureTestingModule({
      imports: [MyBookingsComponent],
      providers: [
        provideRouter([]),
        { provide: ReservationsService, useValue: reservationsService },
        { provide: ExamRequestsService, useValue: examRequestsService },
        { provide: RoomsService, useValue: roomsService },
        { provide: AuthService, useValue: { currentUser: () => user, role: () => user.role } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MyBookingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  function cancelButtons(): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll('tbody button')).filter((button) =>
      button.textContent?.includes('Anulează'),
    ) as HTMLButtonElement[];
  }

  describe('for a teacher', () => {
    it('loads only the reservations of the logged in user', async () => {
      await setup(TEACHER, [reservation({})]);

      expect(reservationsService.search).toHaveBeenCalledWith({ userId: 2 });
      expect(examRequestsService.getAll).not.toHaveBeenCalled();
      expect(element.querySelector('h1')?.textContent).toBe('Rezervările mele');
      const cells = element.querySelectorAll('tbody td');
      expect(cells[0].textContent).toContain('C101');
      expect(cells[2].textContent).toContain('Laborator');
      expect(cells[3].textContent).toContain('Aprobată');
    });

    it('shows the newest reservation first', async () => {
      await setup(TEACHER, [
        reservation({
          reservationId: 1,
          reason: 'Veche',
          startTime: inDays(1, 8),
          endTime: inDays(1, 9),
        }),
        reservation({
          reservationId: 2,
          reason: 'Nouă',
          startTime: inDays(5, 8),
          endTime: inDays(5, 9),
        }),
      ]);

      const rows = element.querySelectorAll('tbody tr');
      expect(rows[0].textContent).toContain('Nouă');
      expect(rows[1].textContent).toContain('Veche');
    });

    it('offers cancel only for approved reservations that have not ended', async () => {
      await setup(TEACHER, [
        reservation({ reservationId: 1 }),
        reservation({ reservationId: 2, status: 'cancelled' }),
        reservation({ reservationId: 3, status: 'finalized' }),
        reservation({ reservationId: 4, startTime: inDays(-2, 8), endTime: inDays(-2, 9) }),
      ]);

      expect(cancelButtons().length).toBe(1);
    });

    it('asks for confirmation, cancels the reservation and reloads the list', async () => {
      await setup(TEACHER, [reservation({})]);

      cancelButtons()[0].click();
      fixture.detectChanges();
      expect(element.querySelector('app-confirm-dialog')).not.toBeNull();
      expect(reservationsService.cancel).not.toHaveBeenCalled();

      reservationsService.search.and.returnValue(of([reservation({ status: 'cancelled' })]));
      component.confirmCancel();
      fixture.detectChanges();

      expect(reservationsService.cancel).toHaveBeenCalledWith(7);
      expect(reservationsService.search).toHaveBeenCalledTimes(2);
      expect(element.querySelector('app-confirm-dialog')).toBeNull();
      expect(element.textContent).toContain('Rezervarea a fost anulată.');
      expect(element.textContent).toContain('Anulată');
    });

    it('keeps the dialog open and shows the error when cancelling fails', async () => {
      await setup(TEACHER, [reservation({})]);
      reservationsService.cancel.and.returnValue(
        throwError(
          () =>
            new HttpErrorResponse({ status: 400, error: 'Rezervarea nu mai poate fi anulată.' }),
        ),
      );

      component.askCancel(component.rows()[0]);
      component.confirmCancel();
      fixture.detectChanges();

      expect(element.querySelector('app-confirm-dialog')).not.toBeNull();
      expect(element.textContent).toContain('Rezervarea nu mai poate fi anulată.');
      expect(component.isCancelling()).toBeFalse();
    });

    it('does not cancel when the dialog is closed', async () => {
      await setup(TEACHER, [reservation({})]);

      component.askCancel(component.rows()[0]);
      component.closeCancelDialog();

      expect(component.rowToCancel()).toBeNull();
      expect(reservationsService.cancel).not.toHaveBeenCalled();
    });

    it('says when there are no reservations', async () => {
      await setup(TEACHER, []);
      expect(element.textContent).toContain('Nu ai nicio rezervare.');
      expect(element.querySelector('table')).toBeNull();
    });

    it('shows the error with a retry button', async () => {
      await setup(TEACHER, []);
      reservationsService.search.and.returnValue(
        throwError(() => new HttpErrorResponse({ status: 0 })),
      );

      component.load();
      fixture.detectChanges();
      expect(element.textContent).toContain('Serverul nu răspunde.');

      reservationsService.search.and.returnValue(of([reservation({})]));
      (element.querySelector('.alert-error + button') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(element.textContent).not.toContain('Serverul nu răspunde.');
      expect(element.querySelectorAll('tbody tr').length).toBe(1);
    });
  });

  describe('for a group leader', () => {
    it('shows only the own exam requests, with the room name and the answer', async () => {
      await setup(
        LEADER,
        [],
        [
          examRequest({ state: 'rejected', comment: 'Sala este ocupată.' }),
          examRequest({ examRequestId: 9, groupLeaderUserId: 6, subject: 'Altă materie' }),
        ],
      );

      expect(reservationsService.search).not.toHaveBeenCalled();
      expect(element.querySelector('h1')?.textContent).toBe('Cererile mele');
      expect(element.querySelectorAll('tbody tr').length).toBe(1);
      const text = element.querySelector('tbody')?.textContent ?? '';
      expect(text).toContain('C101');
      expect(text).toContain('Ingineria Programelor · grupa 3141A');
      expect(text).toContain('Respinsă');
      expect(text).toContain('Sala este ocupată.');
      expect(text).not.toContain('Altă materie');
    });

    it('has nothing to cancel', async () => {
      await setup(LEADER, [], [examRequest({ state: 'approved' })]);
      expect(cancelButtons().length).toBe(0);
    });

    it('says when no request was sent', async () => {
      await setup(LEADER, [], []);
      expect(element.textContent).toContain('Nu ai trimis nicio cerere.');
    });
  });
});
