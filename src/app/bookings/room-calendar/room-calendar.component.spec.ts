import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { UserRole } from '../../models/enums';
import { Reservation } from '../../models/reservation.model';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { ReservationsService } from '../../services/reservations.service';
import { RoomsService } from '../../services/rooms.service';
import { addDays, startOfWeek, toLocalIsoString } from '../booking-dates';
import { RoomCalendarComponent } from './room-calendar.component';

const ROOM: Room = {
  resourceId: 3,
  capacity: 60,
  building: 'C',
  resource: { resourceId: 3, name: 'C101', description: null, isActive: true },
};

describe('RoomCalendarComponent', () => {
  const monday = startOfWeek(new Date());
  const wednesday = addDays(monday, 2);

  function reservationAt(hour: number): Reservation {
    const start = new Date(
      wednesday.getFullYear(),
      wednesday.getMonth(),
      wednesday.getDate(),
      hour,
    );
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate(), hour + 2);
    return {
      reservationId: 7,
      resourceId: 3,
      roomName: 'C101',
      userId: 2,
      userName: 'Ion Popescu',
      startTime: toLocalIsoString(start),
      endTime: toLocalIsoString(end),
      type: 'direct',
      status: 'approved',
      reason: 'Laborator',
    };
  }

  let fixture: ComponentFixture<RoomCalendarComponent>;
  let component: RoomCalendarComponent;
  let element: HTMLElement;
  let roomsService: jasmine.SpyObj<RoomsService>;
  let reservationsService: jasmine.SpyObj<ReservationsService>;

  async function setup(id = '3', role: UserRole = 'teacher', room: Room = ROOM): Promise<void> {
    roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['getById']);
    reservationsService = jasmine.createSpyObj<ReservationsService>('ReservationsService', [
      'search',
    ]);
    roomsService.getById.and.returnValue(of(room));
    reservationsService.search.and.returnValue(of([reservationAt(10)]));

    await TestBed.configureTestingModule({
      imports: [RoomCalendarComponent],
      providers: [
        provideRouter([]),
        { provide: RoomsService, useValue: roomsService },
        { provide: ReservationsService, useValue: reservationsService },
        { provide: ExamRequestsService, useValue: {} },
        { provide: AuthService, useValue: { role: () => role, currentUser: () => null } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomCalendarComponent);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    component = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
  }

  function buttonWithText(text: string): HTMLButtonElement | undefined {
    return Array.from(element.querySelectorAll('button')).find((button) =>
      button.textContent?.includes(text),
    );
  }

  it('loads the room and the reservations of the current week', async () => {
    await setup();

    expect(roomsService.getById).toHaveBeenCalledWith(3);
    expect(reservationsService.search).toHaveBeenCalledWith({
      roomId: 3,
      from: toLocalIsoString(monday),
      to: toLocalIsoString(addDays(monday, 7)),
    });
    expect(element.querySelector('h1')?.textContent).toContain('C101');
  });

  it('shows the reservation on its day and the other days as free', async () => {
    await setup();

    const days = element.querySelectorAll('.day');
    expect(days.length).toBe(7);
    expect(days[2].textContent).toContain('10:00–12:00');
    expect(days[2].textContent).toContain('Ion Popescu');
    expect(days[2].textContent).toContain('Laborator');
    expect(days[0].textContent).toContain('Liberă');
  });

  it('does not call the backend for an invalid id', async () => {
    await setup('abc');

    expect(roomsService.getById).not.toHaveBeenCalled();
    expect(reservationsService.search).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Sala nu a fost găsită.');
  });

  it('shows the error when the room cannot be loaded', async () => {
    await setup();
    roomsService.getById.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));

    component.loadRoom(99);
    fixture.detectChanges();

    expect(element.textContent).toContain('Elementul căutat nu a fost găsit.');
  });

  it('moves to the next and the previous week and back to the current one', async () => {
    await setup();

    component.moveWeek(1);
    fixture.detectChanges();
    expect(reservationsService.search.calls.mostRecent().args[0]?.from).toBe(
      toLocalIsoString(addDays(monday, 7)),
    );

    component.moveWeek(-2);
    fixture.detectChanges();
    expect(reservationsService.search.calls.mostRecent().args[0]?.from).toBe(
      toLocalIsoString(addDays(monday, -7)),
    );

    component.goToCurrentWeek();
    fixture.detectChanges();
    expect(reservationsService.search.calls.mostRecent().args[0]?.from).toBe(
      toLocalIsoString(monday),
    );
  });

  it('shows the error of the week with a retry button', async () => {
    await setup();
    reservationsService.search.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 0 })),
    );

    component.loadWeek();
    fixture.detectChanges();
    expect(element.textContent).toContain('Serverul nu răspunde.');

    reservationsService.search.and.returnValue(of([]));
    buttonWithText('Reîncearcă')?.click();
    fixture.detectChanges();
    expect(element.textContent).not.toContain('Serverul nu răspunde.');
  });

  it('lets teachers and the secretariat reserve directly', async () => {
    await setup('3', 'teacher');
    expect(buttonWithText('Rezervă sala')).toBeDefined();
    expect(component.bookingMode()).toBe('direct');
  });

  it('lets the secretariat reserve directly too', async () => {
    await setup('3', 'secretariat');
    expect(component.bookingMode()).toBe('direct');
  });

  it('lets group leaders send an exam request', async () => {
    await setup('3', 'group_leader');
    expect(buttonWithText('Cere sala pentru examen')).toBeDefined();
    expect(buttonWithText('Rezervă sala')).toBeUndefined();
    expect(component.bookingMode()).toBe('exam');
  });

  it('does not offer booking for an inactive room', async () => {
    await setup('3', 'teacher', {
      ...ROOM,
      resource: { resourceId: 3, name: 'C101', description: null, isActive: false },
    });

    expect(buttonWithText('Rezervă sala')).toBeUndefined();
    expect(element.textContent).toContain('Sala este indisponibilă');
  });

  it('opens the booking dialog and reloads the week after a booking', async () => {
    await setup();

    buttonWithText('Rezervă sala')?.click();
    fixture.detectChanges();
    expect(element.querySelector('app-booking-dialog')).not.toBeNull();

    const callsBefore = reservationsService.search.calls.count();
    component.onBooked();
    fixture.detectChanges();

    expect(element.querySelector('app-booking-dialog')).toBeNull();
    expect(element.textContent).toContain('Rezervarea a fost creată.');
    expect(reservationsService.search.calls.count()).toBe(callsBefore + 1);
  });

  it('tells the group leader that the request was sent', async () => {
    await setup('3', 'group_leader');

    component.onBooked();
    fixture.detectChanges();

    expect(element.textContent).toContain('Cererea a fost trimisă.');
  });
});
