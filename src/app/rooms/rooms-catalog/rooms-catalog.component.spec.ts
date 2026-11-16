import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { UserRole } from '../../models/enums';
import { Room } from '../../models/room.model';
import { AuthService } from '../../services/auth.service';
import { RoomsService } from '../../services/rooms.service';
import { RoomsCatalogComponent } from './rooms-catalog.component';

const ROOMS: Room[] = [
  {
    resourceId: 1,
    capacity: 40,
    building: 'C',
    resource: { resourceId: 1, name: 'C201', description: null, isActive: true },
  },
  {
    resourceId: 2,
    capacity: 24,
    building: 'A',
    resource: { resourceId: 2, name: 'L3', description: null, isActive: false },
  },
];

describe('RoomsCatalogComponent', () => {
  let fixture: ComponentFixture<RoomsCatalogComponent>;
  let roomsService: jasmine.SpyObj<RoomsService>;

  async function setup(role: UserRole): Promise<HTMLElement> {
    roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['getAll', 'delete']);
    roomsService.getAll.and.returnValue(of(ROOMS));
    roomsService.delete.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [RoomsCatalogComponent],
      providers: [
        provideRouter([]),
        { provide: RoomsService, useValue: roomsService },
        { provide: AuthService, useValue: { hasRole: (r: UserRole) => r === role } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomsCatalogComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows a card for each room, including the unavailable status', async () => {
    const element = await setup('teacher');
    expect(element.querySelectorAll('.room-card').length).toBe(2);
    expect(element.textContent).toContain('Indisponibilă');
  });

  it('hides add, edit and delete from teachers', async () => {
    const element = await setup('teacher');
    expect(element.textContent).not.toContain('Adaugă sală');
    expect(element.textContent).not.toContain('Editează');
    expect(element.textContent).not.toContain('Șterge');
  });

  it('shows add, edit and delete to the secretariat', async () => {
    const element = await setup('secretariat');
    expect(element.textContent).toContain('Adaugă sală');
    expect(element.querySelectorAll('.room-card').length).toBe(2);
    expect(element.textContent).toContain('Editează');
  });

  it('filters the cards by building', async () => {
    const element = await setup('teacher');
    fixture.componentInstance.building.set('A');
    fixture.detectChanges();
    expect(element.querySelectorAll('.room-card').length).toBe(1);
    expect(element.textContent).toContain('1 din 2 săli');
  });

  it('deletes a room only after confirmation and reloads the list', async () => {
    await setup('secretariat');
    const component = fixture.componentInstance;

    component.askDelete(ROOMS[0]);
    expect(roomsService.delete).not.toHaveBeenCalled();

    component.confirmDelete();
    expect(roomsService.delete).toHaveBeenCalledWith(1);
    expect(roomsService.getAll).toHaveBeenCalledTimes(2);
    expect(component.roomToDelete()).toBeNull();
  });
});
