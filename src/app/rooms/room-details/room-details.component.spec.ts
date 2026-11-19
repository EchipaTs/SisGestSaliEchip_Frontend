import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { UserRole } from '../../models/enums';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { RoomsService } from '../../services/rooms.service';
import { RoomDetailsComponent } from './room-details.component';

const ROOM: Room = {
  resourceId: 3,
  capacity: 60,
  building: 'C',
  resource: { resourceId: 3, name: 'C101', description: 'Sală de curs', isActive: true },
};

describe('RoomDetailsComponent', () => {
  let fixture: ComponentFixture<RoomDetailsComponent>;
  let roomsService: jasmine.SpyObj<RoomsService>;

  async function setup(id: string, role: UserRole = 'teacher'): Promise<HTMLElement> {
    roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['getById', 'delete']);
    roomsService.getById.and.returnValue(of(ROOM));
    roomsService.delete.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [RoomDetailsComponent],
      providers: [
        provideRouter([]),
        { provide: RoomsService, useValue: roomsService },
        { provide: AuthService, useValue: { hasRole: (r: UserRole) => r === role } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomDetailsComponent);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('loads and shows the room details', async () => {
    const element = await setup('3');
    expect(roomsService.getById).toHaveBeenCalledWith(3);
    expect(element.querySelector('h1')?.textContent).toContain('C101');
    expect(element.textContent).toContain('60 locuri');
    expect(element.textContent).toContain('Corp C');
  });

  it('links to the calendar of the room', async () => {
    const element = await setup('3');
    const link = element.querySelector<HTMLAnchorElement>('a[href="/rooms/3/calendar"]');
    expect(link?.textContent).toContain('Deschide calendarul');
  });

  it('does not call the backend for an invalid id', async () => {
    const element = await setup('abc');
    expect(roomsService.getById).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Sala nu a fost găsită.');
  });

  it('shows the not-found message for a missing room', async () => {
    const element = await setup('99');
    roomsService.getById.and.returnValue(throwError(() => new Error('Sala nu a fost găsită.')));
    fixture.componentInstance.load('99');
    fixture.detectChanges();
    expect(element.textContent).toContain('Sala nu a fost găsită.');
  });

  it('hides edit and delete from teachers', async () => {
    const element = await setup('3', 'teacher');
    expect(element.textContent).not.toContain('Editează');
  });

  it('lets the secretariat delete the room and returns to the list', async () => {
    await setup('3', 'secretariat');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture.componentInstance.askDelete();
    fixture.componentInstance.confirmDelete();

    expect(roomsService.delete).toHaveBeenCalledWith(3);
    expect(router.navigate).toHaveBeenCalledWith(['/rooms']);
  });
});
