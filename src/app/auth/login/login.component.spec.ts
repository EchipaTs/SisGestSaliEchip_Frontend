import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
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

    expect(authService.login).toHaveBeenCalledWith('ion.popescu@usv.ro');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/rooms');
  });

  it('shows a message when no account has the email', () => {
    authService.login.and.returnValue(of(null));
    fill('necunoscut@usv.ro');
    component.submit();

    expect(component.errorMessage()).toContain('Nu există niciun cont');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('shows the server error when the backend is down', () => {
    authService.login.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    fill('ion.popescu@usv.ro');
    component.submit();

    expect(component.errorMessage()).toContain('Serverul nu răspunde');
    expect(component.isSubmitting()).toBeFalse();
  });
});
