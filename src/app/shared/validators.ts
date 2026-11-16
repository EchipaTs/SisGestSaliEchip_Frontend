import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Domeniile acceptate (REQ-01 și validarea din backend). */
export const INSTITUTIONAL_EMAIL_DOMAINS: readonly string[] = ['@usv.ro', '@student.usv.ro'];

const INSTITUTIONAL_EMAIL_PATTERN = /^[^\s@]+@(student\.)?usv\.ro$/i;

export function isInstitutionalEmail(email: string): boolean {
  return INSTITUTIONAL_EMAIL_PATTERN.test(email.trim());
}

/**
 * Validator pentru emailul instituțional.
 * Un câmp gol nu e marcat aici; pentru asta se folosește Validators.required.
 */
export const institutionalEmailValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value: unknown = control.value;
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  return isInstitutionalEmail(value) ? null : { institutionalEmail: true };
};
