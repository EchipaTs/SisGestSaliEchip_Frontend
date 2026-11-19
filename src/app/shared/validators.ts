// Validatori pentru formulare
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const INSTITUTIONAL_EMAIL_DOMAINS: readonly string[] = ['@usv.ro', '@student.usv.ro'];

const INSTITUTIONAL_EMAIL_PATTERN = /^[^\s@]+@(student\.)?usv\.ro$/i;

export function isInstitutionalEmail(email: string): boolean {
  return INSTITUTIONAL_EMAIL_PATTERN.test(email.trim());
}

export const integerValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value: unknown = control.value;
  if (value === null || value === '') {
    return null;
  }
  return typeof value === 'number' && Number.isInteger(value) ? null : { integer: true };
};

export const institutionalEmailValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value: unknown = control.value;
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  return isInstitutionalEmail(value) ? null : { institutionalEmail: true };
};

export const notBlankValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value: unknown = control.value;
  return typeof value === 'string' && value.trim() !== '' ? null : { notBlank: true };
};
