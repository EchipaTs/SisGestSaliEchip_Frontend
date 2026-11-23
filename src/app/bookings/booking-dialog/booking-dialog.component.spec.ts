import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ExamRequest } from '../../models/exam-request.model';
import { Reservation } from '../../models/reservation.model';
import { Room } from '../../models/room.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { ReservationsService } from '../../services/reservations.service';
import { addDays, toDateInputValue } from '../booking-dates';
import { BookingDialogComponent, BookingMode } from './booking-dialog.component';

const ROOM: Room = {
  resourceId: 3,
  capacity: 30,
  building: 'C',
  resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
};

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

const RESERVATION: Reservation = {
  reservationId: 1,
  resourceId: 3,
  roomName: 'C101',
  userId: 2,
  userName: 'Ion Popescu',
  startTime: '2026-11-20T10:00:00',
  endTime: '2026-11-20T12:00:00',
  type: 'direct',
  status: 'approved',
};

const EXAM_REQUEST: ExamRequest = {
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
};

describe('BookingDialogComponent', () => {
  const tomorrow = toDateInputValue(addDays(new Date(), 1));

  let fixture: ComponentFixture<BookingDialogComponent>;
  let component: BookingDialogComponent;
  let element: HTMLElement;
  let reservationsService: jasmine.SpyObj<ReservationsService>;
  let examRequestsService: jasmine.SpyObj<ExamRequestsService>;
  let saved = 0;

  function setup(mode: BookingMode, user: User): void {
    reservationsService = jasmine.createSpyObj<ReservationsService>('ReservationsService', [
      'create',
    ]);
    examRequestsService = jasmine.createSpyObj<ExamRequestsService>('ExamRequestsService', [
      'create',
    ]);
    reservationsService.create.and.returnValue(of());
    examRequestsService.create.and.returnValue(of());

    TestBed.configureTestingModule({
      imports: [BookingDialogComponent],
      providers: [
        { provide: ReservationsService, useValue: reservationsService },
        { provide: ExamRequestsService, useValue: examRequestsService },
        { provide: AuthService, useValue: { currentUser: () => user } },
      ],
    });

    saved = 0;
    fixture = TestBed.createComponent(BookingDialogComponent);
    fixture.componentRef.setInput('room', ROOM);
    fixture.componentRef.setInput('mode', mode);
    component = fixture.componentInstance;
    component.saved.subscribe(() => saved++);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  describe('direct reservation', () => {
    beforeEach(() => setup('direct', TEACHER));

    it('asks for the reason and not for the exam details', () => {
      expect(element.querySelector('#booking-reason')).not.toBeNull();
      expect(element.querySelector('#booking-subject')).toBeNull();
      expect(element.textContent).toContain('Rezervă sala');
    });

    it('creates the reservation with the local times and closes', () => {
      reservationsService.create.and.returnValue(of(RESERVATION));
      component.form.patchValue({
        date: tomorrow,
        startTime: '10:00',
        endTime: '12:00',
        reason: '  Laborator  ',
      });

      component.save();

      expect(reservationsService.create).toHaveBeenCalledWith({
        resourceId: 3,
        userId: 2,
        startTime: `${tomorrow}T10:00:00`,
        endTime: `${tomorrow}T12:00:00`,
        reason: 'Laborator',
      });
      expect(saved).toBe(1);
    });

    it('sends no reason when the field is empty', () => {
      reservationsService.create.and.returnValue(of(RESERVATION));
      component.form.patchValue({ date: tomorrow, startTime: '10:00', endTime: '12:00' });

      component.save();

      expect(reservationsService.create.calls.mostRecent().args[0].reason).toBeNull();
    });

    it('does not call the backend while the hours are missing', () => {
      component.form.patchValue({ date: tomorrow, startTime: '', endTime: '' });
      component.save();
      fixture.detectChanges();

      expect(reservationsService.create).not.toHaveBeenCalled();
      expect(element.textContent).toContain('Alege ora de început.');
    });

    it('rejects an end hour before the start hour', () => {
      component.form.patchValue({ date: tomorrow, startTime: '12:00', endTime: '10:00' });
      component.save();
      fixture.detectChanges();

      expect(reservationsService.create).not.toHaveBeenCalled();
      expect(element.textContent).toContain('Ora de sfârșit trebuie să fie după ora de început.');
    });

    it('rejects an interval in the past', () => {
      const yesterday = toDateInputValue(addDays(new Date(), -1));
      component.form.patchValue({ date: yesterday, startTime: '10:00', endTime: '12:00' });
      component.save();

      expect(reservationsService.create).not.toHaveBeenCalled();
      expect(component.intervalError()).toBe('Intervalul trebuie să fie în viitor.');
    });

    it('shows the message from the server and stays open', () => {
      reservationsService.create.and.returnValue(
        throwError(
          () =>
            new HttpErrorResponse({
              status: 400,
              error: 'Sala este deja rezervată în acest interval.',
            }),
        ),
      );
      component.form.patchValue({ date: tomorrow, startTime: '10:00', endTime: '12:00' });

      component.save();
      fixture.detectChanges();

      expect(saved).toBe(0);
      expect(component.isSaving()).toBeFalse();
      expect(element.textContent).toContain('Sala este deja rezervată în acest interval.');
    });

    it('closes without saving on cancel', () => {
      let cancelled = 0;
      component.cancelled.subscribe(() => cancelled++);
      component.cancel();
      expect(cancelled).toBe(1);
    });
  });

  describe('exam request', () => {
    beforeEach(() => setup('exam', LEADER));

    it('asks for the exam details, with the group of the leader already filled', () => {
      expect(element.querySelector('#booking-subject')).not.toBeNull();
      expect(element.querySelector('#booking-reason')).toBeNull();
      expect((element.querySelector('#booking-group') as HTMLInputElement).value).toBe('3141A');
      expect(element.textContent).toContain('Cerere de sală pentru examen');
    });

    it('requires the subject', () => {
      component.form.patchValue({ date: tomorrow, startTime: '10:00', endTime: '12:00' });
      component.save();
      fixture.detectChanges();

      expect(examRequestsService.create).not.toHaveBeenCalled();
      expect(element.textContent).toContain('Materia este obligatorie.');
    });

    it('does not accept more students than the room capacity', () => {
      component.form.patchValue({
        date: tomorrow,
        startTime: '10:00',
        endTime: '12:00',
        subject: 'Ingineria Programelor',
        studentCount: 31,
      });
      component.save();
      fixture.detectChanges();

      expect(examRequestsService.create).not.toHaveBeenCalled();
      expect(element.textContent).toContain('între 1 și 30');
    });

    it('sends the exam request for the logged in group leader', () => {
      examRequestsService.create.and.returnValue(of(EXAM_REQUEST));
      component.form.patchValue({
        date: tomorrow,
        startTime: '09:00',
        endTime: '11:00',
        subject: ' Ingineria Programelor ',
        studentCount: 28,
      });

      component.save();

      expect(examRequestsService.create).toHaveBeenCalledWith({
        groupLeaderUserId: 5,
        roomId: 3,
        subject: 'Ingineria Programelor',
        groupCode: '3141A',
        studentCount: 28,
        startTime: `${tomorrow}T09:00:00`,
        endTime: `${tomorrow}T11:00:00`,
      });
      expect(reservationsService.create).not.toHaveBeenCalled();
      expect(saved).toBe(1);
    });
  });
});
