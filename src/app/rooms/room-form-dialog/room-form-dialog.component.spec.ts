import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Room } from '../../models/room.model';
import { RoomsService } from '../../services/rooms.service';
import { RoomFormDialogComponent } from './room-form-dialog.component';

const EXISTING_ROOM: Room = {
  resourceId: 7,
  capacity: 40,
  building: 'C',
  resource: { resourceId: 7, name: 'C201', description: 'Etaj 2', isActive: true },
};

describe('RoomFormDialogComponent', () => {
  let fixture: ComponentFixture<RoomFormDialogComponent>;
  let component: RoomFormDialogComponent;
  let roomsService: jasmine.SpyObj<RoomsService>;

  async function setup(room: Room | null): Promise<void> {
    roomsService = jasmine.createSpyObj<RoomsService>('RoomsService', ['create', 'update']);
    await TestBed.configureTestingModule({
      imports: [RoomFormDialogComponent],
      providers: [{ provide: RoomsService, useValue: roomsService }],
    }).compileComponents();
    fixture = TestBed.createComponent(RoomFormDialogComponent);
    fixture.componentRef.setInput('room', room);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('create mode', () => {
    beforeEach(() => setup(null));

    it('sends the create request with trimmed values and a null empty description', () => {
      roomsService.create.and.returnValue(of(EXISTING_ROOM));
      const saved = jasmine.createSpy('saved');
      component.saved.subscribe(saved);

      component.form.setValue({ name: ' C204 ', building: ' C ', capacity: 30, description: ' ' });
      component.save();

      expect(roomsService.create).toHaveBeenCalledWith({
        capacity: 30,
        building: 'C',
        resource: { name: 'C204', description: null },
      });
      expect(saved).toHaveBeenCalledWith(EXISTING_ROOM);
    });

    it('does not send invalid data (missing name, capacity 0 or fractional)', () => {
      component.form.setValue({ name: '', building: 'C', capacity: 0, description: '' });
      component.save();
      component.form.setValue({ name: 'C1', building: 'C', capacity: 2.5, description: '' });
      component.save();

      expect(roomsService.create).not.toHaveBeenCalled();
      expect(component.form.controls.capacity.hasError('integer')).toBeTrue();
    });

    it('shows the backend error message and keeps the dialog open', () => {
      roomsService.create.and.returnValue(
        throwError(
          () => new HttpErrorResponse({ status: 400, error: 'Există deja o sală cu acest nume.' }),
        ),
      );
      component.form.setValue({ name: 'C201', building: 'C', capacity: 30, description: '' });
      component.save();

      expect(component.errorMessage()).toBe('Există deja o sală cu acest nume.');
      expect(component.isSaving()).toBeFalse();
    });
  });

  describe('edit mode', () => {
    beforeEach(() => setup(EXISTING_ROOM));

    it('locks the name and description, which the backend does not update', () => {
      expect(component.form.controls.name.disabled).toBeTrue();
      expect(component.form.controls.description.disabled).toBeTrue();
      expect(component.form.controls.capacity.value).toBe(40);
    });

    it('sends the full resource and a matching resourceId in the PUT body', () => {
      roomsService.update.and.returnValue(of(EXISTING_ROOM));
      component.form.patchValue({ capacity: 45, building: 'D' });
      component.save();

      expect(roomsService.update).toHaveBeenCalledWith(7, {
        resourceId: 7,
        capacity: 45,
        building: 'D',
        resource: EXISTING_ROOM.resource!,
      });
    });
  });
});
