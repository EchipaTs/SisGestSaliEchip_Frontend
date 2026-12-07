import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { User } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { UserFormDialogComponent } from './user-form-dialog.component';

const USER: User = {
  userId: 5,
  name: 'Ion Popescu',
  institutionalEmail: 'ion.popescu@usv.ro',
  role: 'teacher',
  department: 'Informatică',
};

describe('UserFormDialogComponent', () => {
  let fixture: ComponentFixture<UserFormDialogComponent>;
  let component: UserFormDialogComponent;
  let usersService: jasmine.SpyObj<UsersService>;
  let element: HTMLElement;

  async function setup(
    user: User | null,
    lockRole = false,
    allowedRoles?: readonly User['role'][],
  ): Promise<void> {
    usersService = jasmine.createSpyObj<UsersService>('UsersService', ['create', 'update']);
    await TestBed.configureTestingModule({
      imports: [UserFormDialogComponent],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compileComponents();
    fixture = TestBed.createComponent(UserFormDialogComponent);
    fixture.componentRef.setInput('user', user);
    fixture.componentRef.setInput('lockRole', lockRole);
    if (allowedRoles) {
      fixture.componentRef.setInput('allowedRoles', allowedRoles);
    }
    component = fixture.componentInstance;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  function roleDetailLabel(): string | undefined {
    return element.querySelector('label[for="user-role-detail"]')?.textContent?.trim();
  }

  describe('create mode', () => {
    beforeEach(() => setup(null));

    it('creates a teacher with the department and a normalized email', () => {
      usersService.create.and.returnValue(of(USER));
      component.form.setValue({
        name: ' Ion Popescu ',
        institutionalEmail: ' Ion.Popescu@USV.ro ',
        password: 'parola123',
        role: 'teacher',
        roleDetail: ' Informatică ',
      });
      component.save();

      expect(usersService.create).toHaveBeenCalledWith({
        name: 'Ion Popescu',
        institutionalEmail: 'ion.popescu@usv.ro',
        password: 'parola123',
        role: 'teacher',
        department: 'Informatică',
      });
    });

    it('sends only the field of the chosen role', () => {
      usersService.create.and.returnValue(of(USER));
      component.form.setValue({
        name: 'Maria Rusu',
        institutionalEmail: 'maria.rusu@usv.ro',
        password: 'parola123',
        role: 'secretariat',
        roleDetail: 'Birou 12',
      });
      component.save();

      const request = usersService.create.calls.mostRecent().args[0];
      expect(request.role).toBe('secretariat');
      expect(Object.keys(request)).toContain('office');
      expect(Object.keys(request)).not.toContain('department');
      expect(Object.keys(request)).not.toContain('groupCode');
    });

    it('shows no extra field until a role is chosen', () => {
      expect(roleDetailLabel()).toBeUndefined();
    });

    it('shows only the extra field of the selected role', () => {
      component.form.controls.role.setValue('teacher');
      fixture.detectChanges();
      expect(roleDetailLabel()).toBe('Departament');

      component.form.controls.role.setValue('secretariat');
      fixture.detectChanges();
      expect(roleDetailLabel()).toBe('Birou');

      component.form.controls.role.setValue('group_leader');
      fixture.detectChanges();
      expect(roleDetailLabel()).toBe('Cod grupă');
      expect(element.querySelectorAll('#user-role-detail').length).toBe(1);
    });

    it('clears the extra field when the role changes', () => {
      component.form.controls.role.setValue('teacher');
      component.form.controls.roleDetail.setValue('Informatică');
      component.form.controls.role.setValue('group_leader');

      expect(component.form.controls.roleDetail.value).toBe('');
    });

    it('rejects a personal email, a short password, a missing role and a blank detail', () => {
      component.form.setValue({
        name: 'Ion',
        institutionalEmail: 'ion@gmail.com',
        password: 'scurta',
        role: '',
        roleDetail: '',
      });
      component.save();

      expect(usersService.create).not.toHaveBeenCalled();
      expect(component.form.controls.institutionalEmail.hasError('institutionalEmail')).toBeTrue();
      expect(component.form.controls.password.hasError('minlength')).toBeTrue();
      expect(component.form.controls.role.hasError('required')).toBeTrue();
      expect(component.form.controls.roleDetail.hasError('notBlank')).toBeTrue();
    });

    it('does not save when the extra field has only spaces', () => {
      component.form.setValue({
        name: 'Ion',
        institutionalEmail: 'ion@usv.ro',
        password: 'parola123',
        role: 'teacher',
        roleDetail: '   ',
      });
      component.save();
      fixture.detectChanges();

      expect(usersService.create).not.toHaveBeenCalled();
      expect(element.textContent).toContain('Completează câmpul „Departament”.');
    });

    it('creates an admin with no extra field required', () => {
      usersService.create.and.returnValue(of({ ...USER, role: 'admin' }));
      component.form.setValue({
        name: 'Dan Lupu',
        institutionalEmail: 'dan.lupu@usv.ro',
        password: 'parola123',
        role: 'admin',
        roleDetail: '',
      });
      component.save();

      expect(component.form.valid).toBeTrue();
      expect(usersService.create).toHaveBeenCalledWith({
        name: 'Dan Lupu',
        institutionalEmail: 'dan.lupu@usv.ro',
        password: 'parola123',
        role: 'admin',
      });
      expect(roleDetailLabel()).toBeUndefined();
    });

    it('shows the duplicate-email error returned by the backend', () => {
      usersService.create.and.returnValue(
        throwError(() => new Error('Emailul este deja folosit.')),
      );
      component.form.setValue({
        name: 'Ion',
        institutionalEmail: 'ion@usv.ro',
        password: 'parola123',
        role: 'secretariat',
        roleDetail: 'Birou 12',
      });
      component.save();

      expect(component.errorMessage()).toBe('Emailul este deja folosit.');
      expect(component.isSaving()).toBeFalse();
    });
  });

  describe('allowedRoles (used to restrict which roles an admin can create)', () => {
    function roleOptionValues(): string[] {
      return [...element.querySelectorAll('#user-role option')]
        .map((option) => option.getAttribute('value'))
        .filter((value): value is string => value !== null && value !== '');
    }

    it('lists every role by default when creating', async () => {
      await setup(null);
      expect(roleOptionValues()).toEqual(['teacher', 'secretariat', 'group_leader', 'admin']);
    });

    it('restricts the role dropdown to the given roles when creating', async () => {
      await setup(null, false, ['secretariat']);
      expect(roleOptionValues()).toEqual(['secretariat']);
    });

    it('still shows every role when editing, even if allowedRoles is restricted', async () => {
      await setup(USER, false, ['secretariat']);
      expect(roleOptionValues()).toEqual(['teacher', 'secretariat', 'group_leader', 'admin']);
    });
  });

  describe('edit mode', () => {
    it('fills in the extra field of the current role and sends no password', async () => {
      await setup(USER);
      usersService.update.and.returnValue(of(USER));

      expect(component.form.controls.roleDetail.value).toBe('Informatică');
      expect(roleDetailLabel()).toBe('Departament');

      component.save();

      expect(component.form.controls.password.disabled).toBeTrue();
      expect(usersService.update).toHaveBeenCalledWith(5, {
        name: 'Ion Popescu',
        institutionalEmail: 'ion.popescu@usv.ro',
        role: 'teacher',
        department: 'Informatică',
      });
    });

    it('asks for the new field when the role changes', async () => {
      await setup(USER);
      usersService.update.and.returnValue(of(USER));

      component.form.controls.role.setValue('group_leader');
      component.save();
      expect(usersService.update).not.toHaveBeenCalled();

      component.form.controls.roleDetail.setValue('3141A');
      component.save();
      expect(usersService.update).toHaveBeenCalledWith(5, {
        name: 'Ion Popescu',
        institutionalEmail: 'ion.popescu@usv.ro',
        role: 'group_leader',
        groupCode: '3141A',
      });
    });

    it('brings back the saved value when the original role is chosen again', async () => {
      await setup(USER);

      component.form.controls.role.setValue('secretariat');
      expect(component.form.controls.roleDetail.value).toBe('');

      component.form.controls.role.setValue('teacher');
      expect(component.form.controls.roleDetail.value).toBe('Informatică');
    });

    it('locks the role of the logged-in user but still saves the other fields', async () => {
      await setup({ ...USER, role: 'secretariat', office: 'Birou 12' }, true);
      usersService.update.and.returnValue(of(USER));
      component.form.patchValue({ name: 'Ion P.' });
      component.save();

      expect(component.form.controls.role.disabled).toBeTrue();
      expect(usersService.update).toHaveBeenCalledWith(5, {
        name: 'Ion P.',
        institutionalEmail: 'ion.popescu@usv.ro',
        role: 'secretariat',
        office: 'Birou 12',
      });
    });
  });
});
