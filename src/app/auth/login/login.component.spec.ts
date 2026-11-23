import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  const teacher: User = {
    userId: 1,
    name: 'Ion Popescu',
    institutionalEmail: 'ion.popescu@usv.ro',
    role: 'teacher',
    department: 'Informatică',
  };

  beforeEach(async () => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['login']);
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function fill(email: string, password = 'parola123'): void {
    component.form.setValue({ email, password });
  }

  it('does not call the backend when the form is empty', () => {
    component.submit();
    expect(authService.login).not.toHaveBeenCalled();
    expect(component.form.controls.email.touched).toBeTrue();
  });

  it('rejects personal email addresses before calling the backend', () => {
    fill('ion.popescu@gmail.com');
    component.submit();
    fixture.detectChanges();

    expect(authService.login).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Doar emailul instituțional este permis',
    );
  });

  it('navigates to the rooms page after a successful login', () => {
    authService.login.and.returnValue(of(teacher));
    fill('ion.popescu@usv.ro');
    component.submit();

    expect(authService.login).toHaveBeenCalledWith('ion.popescu@usv.ro', 'parola123');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/rooms');
  });

  it('opens the admin panel after the administrator logs in', () => {
    authService.login.and.returnValue(of({ ...teacher, role: 'secretariat', office: 'Birou 12' }));
    fill('secretariat@usv.ro');
    component.submit();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin');
  });

  it('shows a message when the email or the password is wrong', () => {
    authService.login.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' })),
    );
    fill('necunoscut@usv.ro');
    component.submit();

    expect(component.errorMessage()).toBe('Email sau parolă incorectă.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('shows the error message when login fails', () => {
    authService.login.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 0, statusText: 'Unknown Error' })),
    );
    fill('ion.popescu@usv.ro');
    component.submit();

    expect(component.errorMessage()).toContain('Serverul nu răspunde');
    expect(component.isSubmitting()).toBeFalse();
  });
});
