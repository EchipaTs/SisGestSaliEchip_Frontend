import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DEFAULT_AUTHENTICATED_ROUTE } from '../../guards/auth.guard';
import { AuthService } from '../../services/auth.service';
import { extractError } from '../../shared/http-error';
import { institutionalEmailValidator } from '../../shared/validators';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, institutionalEmailValidator]],
    password: ['', Validators.required],
  });

  readonly errorMessage = signal('');
  readonly isSubmitting = signal(false);

  submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.authService.login(this.form.getRawValue().email).subscribe({
      next: (user) => {
        this.isSubmitting.set(false);
        if (!user) {
          this.errorMessage.set('Nu există niciun cont cu acest email instituțional.');
          return;
        }
        void this.router.navigateByUrl(this.safeReturnUrl());
      },
      error: (err: unknown) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(extractError(err));
      },
    });
  }

  /** Acceptă doar adrese interne, ca returnUrl să nu poată trimite în afara aplicației. */
  private safeReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
      ? returnUrl
      : DEFAULT_AUTHENTICATED_ROUTE;
  }
}
