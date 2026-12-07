import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleSyncComponent } from './schedule-sync.component';

describe('ScheduleSyncComponent', () => {
  let fixture: ComponentFixture<ScheduleSyncComponent>;
  let component: ScheduleSyncComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduleSyncComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScheduleSyncComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates with no result yet', () => {
    expect(component.result()).toBeNull();
    expect(component.professors()).toEqual([]);
  });

  it('derives the distinct professor list from the import result, sorted by name', () => {
    component.result.set({
      entries: [
        {
          professorName: 'Maria Ionescu',
          professorEmail: 'maria@usv.ro',
          department: 'Calculatoare',
          courseName: 'Rețele',
          roomName: 'C101',
          dayOfWeek: 'Marți',
          startTime: '12:00',
          endTime: '14:00',
        },
        {
          professorName: 'Ion Popescu',
          professorEmail: 'ion@usv.ro',
          department: 'Calculatoare',
          courseName: 'Ingineria programelor',
          roomName: 'C201',
          dayOfWeek: 'Luni',
          startTime: '10:00',
          endTime: '12:00',
        },
        {
          professorName: 'Ion Popescu',
          professorEmail: 'ion@usv.ro',
          department: 'Calculatoare',
          courseName: 'Baze de date',
          roomName: 'C305',
          dayOfWeek: 'Joi',
          startTime: '08:00',
          endTime: '10:00',
        },
      ],
      errors: [],
    });

    expect(component.professors()).toEqual([
      { professorEmail: 'ion@usv.ro', professorName: 'Ion Popescu' },
      { professorEmail: 'maria@usv.ro', professorName: 'Maria Ionescu' },
    ]);
  });

  it('clears the result and selection on reset', () => {
    component.result.set({ entries: [], errors: [] });
    component.selectedFileName.set('orar.csv');
    component.selectedProfessorEmail.set('ion@usv.ro');

    component.reset();

    expect(component.result()).toBeNull();
    expect(component.selectedFileName()).toBe('');
    expect(component.selectedProfessorEmail()).toBe('');
  });
});
