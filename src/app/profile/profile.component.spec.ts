import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { User } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { UsersService } from '../services/users.service';
import { ProfileComponent } from './profile.component';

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

const ADMIN: User = {
  userId: 9,
  name: 'Admin Principal',
  institutionalEmail: 'admin@usv.ro',
  role: 'admin',
};

describe('ProfileComponent', () => {
  let fixture: ComponentFixture<ProfileComponent>;
  let component: ProfileComponent;
  let element: HTMLElement;
  let usersService: jasmine.SpyObj<UsersService>;
  let authService: {
    currentUser: ReturnType<typeof signal<User>>;
    role: () => string;
    refreshCurrentUser: jasmine.Spy;
  };

  async function setup(user: User): Promise<void> {
    usersService = jasmine.createSpyObj<UsersService>('UsersService', ['update']);
    const currentUser = signal(user);
    authService = {
      currentUser,
      role: () => currentUser().role,
      refreshCurrentUser: jasmine
        .createSpy('refreshCurrentUser')
        .and.callFake((u: User) => currentUser.set(u)),
    };

    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        provideRouter([]),
        { provide: UsersService, useValue: usersService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  it('shows the data of a teacher with the department', async () => {
    await setup(TEACHER);

    const text = element.querySelector('.info')?.textContent ?? '';
    expect(text).toContain('Ion Popescu');
    expect(text).toContain('ion.popescu@usv.ro');
    expect(text).toContain('Cadru didactic');
    expect(text).toContain('Departament');
    expect(text).toContain('Informatică');
    expect(element.textContent).toContain('Vezi rezervările mele');
  });

  it('shows the group code of a group leader', async () => {
    await setup(LEADER);

    const text = element.querySelector('.info')?.textContent ?? '';
    expect(text).toContain('Cod grupă');
    expect(text).toContain('3141A');
    expect(element.textContent).toContain('Vezi cererile mele');
  });

  it('shows a dash when the role field is empty', async () => {
    await setup({ ...TEACHER, department: null });
    expect(component.roleDetailValue()).toBe('—');
  });

  it('hides the role detail row for an admin, who has no extra field', async () => {
    await setup(ADMIN);

    const text = element.querySelector('.info')?.textContent ?? '';
    expect(text).toContain('Admin Principal');
    expect(text).toContain('Administrator');
    expect(text).not.toContain('Departament');
    expect(text).not.toContain('Cod grupă');
    expect(text).not.toContain('Birou');
    expect(component.roleDetailLabel()).toBe('');
  });

  it('opens the edit dialog with the role locked', async () => {
    await setup(TEACHER);

    (element.querySelector('.page-header button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(element.querySelector('app-user-form-dialog')).not.toBeNull();
    expect(element.querySelector<HTMLSelectElement>('#user-role')?.disabled).toBeTrue();
  });

  it('updates the logged in user after the edit and closes the dialog', async () => {
    await setup(TEACHER);
    const updated = { ...TEACHER, name: 'Ion Popescu-Vlad' };
    usersService.update.and.returnValue(of(updated));

    component.isEditing.set(true);
    fixture.detectChanges();
    component.onSaved(updated);
    fixture.detectChanges();

    expect(authService.refreshCurrentUser).toHaveBeenCalledWith(updated);
    expect(element.querySelector('app-user-form-dialog')).toBeNull();
    expect(element.textContent).toContain('Profilul a fost actualizat.');
    expect(element.querySelector('.info')?.textContent).toContain('Ion Popescu-Vlad');
  });

  it('closes the dialog without changes on cancel', async () => {
    await setup(TEACHER);

    component.isEditing.set(true);
    fixture.detectChanges();
    (
      element.querySelector('app-user-form-dialog .btn:not(.btn-primary)') as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(element.querySelector('app-user-form-dialog')).toBeNull();
    expect(authService.refreshCurrentUser).not.toHaveBeenCalled();
  });
});
