import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { UsersListComponent } from './users-list.component';

const USERS: User[] = [
  { userId: 1, name: 'Maria Rusu', institutionalEmail: 'maria.rusu@usv.ro', role: 'secretariat' },
  { userId: 2, name: 'Ion Popescu', institutionalEmail: 'ion.popescu@usv.ro', role: 'teacher' },
  {
    userId: 3,
    name: 'Ana Ștefan',
    institutionalEmail: 'ana.stefan@student.usv.ro',
    role: 'group_leader',
  },
];

describe('UsersListComponent', () => {
  let fixture: ComponentFixture<UsersListComponent>;
  let component: UsersListComponent;
  let usersService: jasmine.SpyObj<UsersService>;
  let element: HTMLElement;

  beforeEach(async () => {
    usersService = jasmine.createSpyObj<UsersService>('UsersService', ['getAll', 'delete']);
    usersService.getAll.and.returnValue(of(USERS));
    usersService.delete.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [UsersListComponent],
      providers: [
        { provide: UsersService, useValue: usersService },
        {
          provide: AuthService,
          useValue: { currentUser: signal(USERS[0]), refreshCurrentUser: jasmine.createSpy() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  it('lists users sorted by name, with their role badge', () => {
    const rows = element.querySelectorAll('tbody tr');
    expect(rows.length).toBe(3);
    expect(rows[0].textContent).toContain('Ana Ștefan');
    expect(element.textContent).toContain('[ȘEF GRUPĂ]');
  });

  it('filters by role and by name without diacritics', () => {
    component.roleFilter.set('teacher');
    fixture.detectChanges();
    expect(element.querySelectorAll('tbody tr').length).toBe(1);

    component.roleFilter.set('');
    component.search.set('stefan');
    fixture.detectChanges();
    expect(element.querySelectorAll('tbody tr').length).toBe(1);
    expect(element.textContent).toContain('Ana Ștefan');
  });

  it('does not allow deleting your own account', () => {
    component.askDelete(USERS[0]);
    expect(component.userToDelete()).toBeNull();
  });

  it('deletes another user after confirmation and reloads the list', () => {
    component.askDelete(USERS[1]);
    component.confirmDelete();
    expect(usersService.delete).toHaveBeenCalledWith(2);
    expect(usersService.getAll).toHaveBeenCalledTimes(2);
  });

  it('lets the secretariat create a user of any role', () => {
    expect(component.creatableRoles()).toEqual(['teacher', 'secretariat', 'group_leader', 'admin']);
  });

  it('does not let the secretariat change anyone’s password', () => {
    expect(component.canChangePassword(USERS[1])).toBeFalse();
    expect(element.textContent).not.toContain('Schimbă parola');
  });
});

const ADMIN: User = {
  userId: 9,
  name: 'Admin Principal',
  institutionalEmail: 'admin@usv.ro',
  role: 'admin',
};

const OTHER_ADMIN: User = {
  userId: 4,
  name: 'Alt Admin',
  institutionalEmail: 'alt.admin@usv.ro',
  role: 'admin',
};

describe('UsersListComponent (logged in as admin)', () => {
  let fixture: ComponentFixture<UsersListComponent>;
  let component: UsersListComponent;
  let element: HTMLElement;

  beforeEach(async () => {
    const usersService = jasmine.createSpyObj<UsersService>('UsersService', ['getAll', 'delete']);
    usersService.getAll.and.returnValue(of([ADMIN, OTHER_ADMIN, USERS[1]]));

    await TestBed.configureTestingModule({
      imports: [UsersListComponent],
      providers: [
        { provide: UsersService, useValue: usersService },
        {
          provide: AuthService,
          useValue: {
            currentUser: signal<User>(ADMIN),
            refreshCurrentUser: jasmine.createSpy(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  it('restricts the admin to creating only secretariat accounts', () => {
    expect(component.creatableRoles()).toEqual(['secretariat']);
  });

  it('lets the admin change their own password and any non-admin’s, but not another admin’s', () => {
    expect(component.canChangePassword(ADMIN)).toBeTrue();
    expect(component.canChangePassword(OTHER_ADMIN)).toBeFalse();
    expect(component.canChangePassword(USERS[1])).toBeTrue();
  });

  it('shows the "Schimbă parola" button only where it is allowed', () => {
    const buttonCount = [...element.querySelectorAll('tbody tr')].filter((row) =>
      row.textContent?.includes('Schimbă parola'),
    ).length;
    expect(buttonCount).toBe(2);
  });

  it('opens the reset-password dialog and shows a confirmation once it reports success', () => {
    component.askChangePassword(USERS[1]);
    fixture.detectChanges();
    expect(component.userForPasswordReset()).toEqual(USERS[1]);

    component.onPasswordChanged();
    expect(component.userForPasswordReset()).toBeNull();
    expect(component.passwordChangedMessage()).toContain(USERS[1].name);
  });
});
