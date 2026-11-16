import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { User } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { UserFormDialogComponent } from './user-form-dialog.component';

const USER: User = {
  userId: 5,
  name: 'Ion Popescu',
  institutionalEmail: 'ion.popescu@usv.ro',
  role: 'teacher',
};

describe('UserFormDialogComponent', () => {
  let fixture: ComponentFixture<UserFormDialogComponent>;
  let component: UserFormDialogComponent;
  let usersService: jasmine.SpyObj<UsersService>;

  async function setup(user: User | null, lockRole = false): Promise<void> {
    usersService = jasmine.createSpyObj<UsersService>('UsersService', ['create', 'update']);
    await TestBed.configureTestingModule({
      imports: [UserFormDialogComponent],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compileComponents();
    fixture = TestBed.createComponent(UserFormDialogComponent);
    fixture.componentRef.setInput('user', user);
    fixture.componentRef.setInput('lockRole', lockRole);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('create mode', () => {
    beforeEach(() => setup(null));

    it('creates a user with a normalized email and the chosen role', () => {
      usersService.create.and.returnValue(of(USER));
      component.form.setValue({
        name: ' Ion Popescu ',
        institutionalEmail: ' Ion.Popescu@USV.ro ',
        password: 'parola123',
        role: 'teacher',
      });
      component.save();

      expect(usersService.create).toHaveBeenCalledWith({
        name: 'Ion Popescu',
        institutionalEmail: 'ion.popescu@usv.ro',
        password: 'parola123',
        role: 'teacher',
      });
    });

    it('rejects a personal email, a short password and a missing role', () => {
      component.form.setValue({
        name: 'Ion',
        institutionalEmail: 'ion@gmail.com',
        password: 'scurta',
        role: '',
      });
      component.save();

      expect(usersService.create).not.toHaveBeenCalled();
      expect(component.form.controls.institutionalEmail.hasError('institutionalEmail')).toBeTrue();
      expect(component.form.controls.password.hasError('minlength')).toBeTrue();
      expect(component.form.controls.role.hasError('required')).toBeTrue();
    });

    it('shows the duplicate-email error returned by the backend', () => {
      usersService.create.and.returnValue(
        throwError(
          () => new HttpErrorResponse({ status: 400, error: 'Emailul este deja folosit.' }),
        ),
      );
      component.form.setValue({
        name: 'Ion',
        institutionalEmail: 'ion@usv.ro',
        password: 'parola123',
        role: 'secretariat',
      });
      component.save();

      expect(component.errorMessage()).toBe('Emailul este deja folosit.');
    });
  });

  describe('edit mode', () => {
    it('updates without sending a password', async () => {
      await setup(USER);
      usersService.update.and.returnValue(of(USER));
      component.form.patchValue({ role: 'group_leader' });
      component.save();

      expect(component.form.controls.password.disabled).toBeTrue();
      expect(usersService.update).toHaveBeenCalledWith(5, {
        name: 'Ion Popescu',
        institutionalEmail: 'ion.popescu@usv.ro',
        role: 'group_leader',
      });
    });

    it('locks the role of the logged-in user but still saves the other fields', async () => {
      await setup({ ...USER, role: 'secretariat' }, true);
      usersService.update.and.returnValue(of(USER));
      component.form.patchValue({ name: 'Ion P.' });
      component.save();

      expect(component.form.controls.role.disabled).toBeTrue();
      expect(usersService.update).toHaveBeenCalledWith(5, {
        name: 'Ion P.',
        institutionalEmail: 'ion.popescu@usv.ro',
        role: 'secretariat',
      });
    });
  });
});
