import { FormControl } from '@angular/forms';
import { institutionalEmailValidator, isInstitutionalEmail, notBlankValidator } from './validators';

describe('isInstitutionalEmail', () => {
  it('accepts staff and student addresses', () => {
    expect(isInstitutionalEmail('ion.popescu@usv.ro')).toBeTrue();
    expect(isInstitutionalEmail('ana.ionescu@student.usv.ro')).toBeTrue();
    expect(isInstitutionalEmail('  Ion.Popescu@USV.RO  ')).toBeTrue();
  });

  it('rejects personal and look-alike addresses', () => {
    expect(isInstitutionalEmail('ion@gmail.com')).toBeFalse();
    expect(isInstitutionalEmail('ion@notusv.ro')).toBeFalse();
    expect(isInstitutionalEmail('ion@usv.ro.evil.com')).toBeFalse();
    expect(isInstitutionalEmail('ion@other.usv.ro')).toBeFalse();
    expect(isInstitutionalEmail('@usv.ro')).toBeFalse();
    expect(isInstitutionalEmail('ion popescu@usv.ro')).toBeFalse();
  });
});

describe('institutionalEmailValidator', () => {
  it('leaves empty values to Validators.required', () => {
    expect(institutionalEmailValidator(new FormControl(''))).toBeNull();
    expect(institutionalEmailValidator(new FormControl(null))).toBeNull();
  });

  it('flags non-institutional emails', () => {
    expect(institutionalEmailValidator(new FormControl('ion@gmail.com'))).toEqual({
      institutionalEmail: true,
    });
  });

  it('accepts institutional emails', () => {
    expect(institutionalEmailValidator(new FormControl('ion@usv.ro'))).toBeNull();
  });
});

describe('notBlankValidator', () => {
  it('flags empty and whitespace-only values', () => {
    expect(notBlankValidator(new FormControl(''))).toEqual({ notBlank: true });
    expect(notBlankValidator(new FormControl('   '))).toEqual({ notBlank: true });
    expect(notBlankValidator(new FormControl(null))).toEqual({ notBlank: true });
  });

  it('accepts text with at least one visible character', () => {
    expect(notBlankValidator(new FormControl(' Informatică '))).toBeNull();
  });
});
