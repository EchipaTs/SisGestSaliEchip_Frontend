import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { ResetPasswordDialogComponent } from './reset-password-dialog.component';

const ADMIN: User = {
  userId: 9,
  name: 'Admin Principal',
  institutionalEmail: 'admin@usv.ro',
  role: 'admin',
};

const TEACHER: User = {
  userId: 2,
  name: 'Ion Popescu',
  institutionalEmail: 'ion.popescu@usv.ro',
  role: 'teacher',
  department: 'Informatică',
};

describe('ResetPasswordDialogComponent', () => {
  let fixture: ComponentFixture<ResetPasswordDialogComponent>;
  let component: ResetPasswordDialogComponent;
  let element: HTMLElement;
  let usersService: jasmine.SpyObj<UsersService>;

  async function setup(user: User): Promise<void> {
    usersService = jasmine.createSpyObj<UsersService>('UsersService', ['changePassword']);
    const authService = { currentUser: signal(ADMIN) };

    await TestBed.configureTestingModule({
      imports: [ResetPasswordDialogComponent],
      providers: [
        { provide: UsersService, useValue: usersService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResetPasswordDialogComponent);
    fixture.componentRef.setInput('user', user);
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  it('shows whose password is being changed', async () => {
    await setup(TEACHER);
    expect(element.textContent).toContain('Ion Popescu');
  });

  it('rejects a password shorter than 8 characters', async () => {
    await setup(TEACHER);
    component.form.setValue({ newPassword: 'scurta' });
    component.save();

    expect(usersService.changePassword).not.toHaveBeenCalled();
    expect(component.form.controls.newPassword.hasError('minlength')).toBeTrue();
  });

  it('changes the password, identifying the admin by the logged in user id', async () => {
    await setup(TEACHER);
    usersService.changePassword.and.returnValue(of(undefined));
    let changed = false;
    component.changed.subscribe(() => (changed = true));

    component.form.setValue({ newPassword: 'parolaNoua123' });
    component.save();

    expect(usersService.changePassword).toHaveBeenCalledWith(TEACHER.userId, {
      requestedByUserId: ADMIN.userId,
      newPassword: 'parolaNoua123',
    });
    expect(changed).toBeTrue();
  });

  it('shows the error sent back by the server (e.g. trying to change another admin)', async () => {
    await setup(ADMIN);
    usersService.changePassword.and.returnValue(
      throwError(() => new Error('Parola unui alt administrator nu poate fi schimbată.')),
    );

    component.form.setValue({ newPassword: 'parolaNoua123' });
    component.save();

    expect(component.errorMessage()).toBe('Parola unui alt administrator nu poate fi schimbată.');
  });

  it('does not emit cancelled while saving', async () => {
    await setup(TEACHER);
    usersService.changePassword.and.returnValue(of(undefined));
    component.isSaving.set(true);
    let cancelled = false;
    component.cancelled.subscribe(() => (cancelled = true));

    component.cancel();

    expect(cancelled).toBeFalse();
  });
});
