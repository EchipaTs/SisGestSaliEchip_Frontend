import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Room } from '../models/room.model';
import { User } from '../models/user.model';
import { ScheduleSyncComponent } from './schedule-sync.component';

describe('ScheduleSyncComponent', () => {
  let fixture: ComponentFixture<ScheduleSyncComponent>;
  let component: ScheduleSyncComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduleSyncComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ScheduleSyncComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  it('starts with no preview and no import result', () => {
    expect(component.preview()).toBeNull();
    expect(component.importResult()).toBeNull();
    expect(component.selectedTeacherUserId()).toBeNull();
    expect(component.selectedRoomResourceId()).toBeNull();
  });

  it('loads only the teacher users, and all rooms, on init', () => {
    fixture.detectChanges();

    const users: User[] = [
      { userId: 1, name: 'Ioana Pop', institutionalEmail: 'ioana.pop@usv.ro', role: 'secretariat' },
      {
        userId: 2,
        name: 'Ion Popescu',
        institutionalEmail: 'ion.popescu@usv.ro',
        role: 'teacher',
        department: 'Calculatoare',
      },
    ];
    http.expectOne(`${environment.apiUrl}/users`).flush(users);

    const rooms: Room[] = [
      {
        resourceId: 5,
        capacity: 30,
        building: 'A',
        resource: { resourceId: 5, name: 'C201', isActive: true },
      },
    ];
    http.expectOne(`${environment.apiUrl}/rooms`).flush(rooms);

    expect(component.sortedTeachers()).toEqual([users[1]]);
    expect(component.sortedRooms()).toEqual(rooms);
  });

  it('sorts rooms by building, then by room name', () => {
    const roomA2: Room = {
      resourceId: 1,
      capacity: 20,
      building: 'B',
      resource: { resourceId: 1, name: 'C305', isActive: true },
    };
    const roomA1: Room = {
      resourceId: 2,
      capacity: 30,
      building: 'A',
      resource: { resourceId: 2, name: 'C201', isActive: true },
    };
    component.rooms.set([roomA2, roomA1]);

    expect(component.sortedRooms()).toEqual([roomA1, roomA2]);
  });

  it('builds a readable label for a room, with its building in parentheses', () => {
    const room: Room = {
      resourceId: 1,
      capacity: 20,
      building: 'Corp A',
      resource: { resourceId: 1, name: 'C305', isActive: true },
    };

    expect(component.roomLabel(room)).toBe('C305 (Corp A)');
  });

  it('clears the preview and import result on reset', () => {
    component.selectedFileName.set('orar.csv');
    component.preview.set({ rows: [], errors: [] });
    component.importResult.set({ imported: 2, errors: [] });
    component.importErrorMessage.set('ceva');

    component.reset();

    expect(component.selectedFileName()).toBe('');
    expect(component.preview()).toBeNull();
    expect(component.importResult()).toBeNull();
    expect(component.importErrorMessage()).toBe('');
  });
});
