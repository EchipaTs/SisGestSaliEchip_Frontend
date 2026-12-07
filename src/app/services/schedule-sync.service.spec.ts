import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ScheduleImportResult } from '../models/schedule-sync.model';
import { ScheduleSyncService } from './schedule-sync.service';

describe('ScheduleSyncService', () => {
  const baseUrl = `${environment.apiUrl}/schedule`;

  let service: ScheduleSyncService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ScheduleSyncService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the file as multipart/form-data to /schedule/import', () => {
    const file = new File(['continut'], 'orar.csv', { type: 'text/csv' });
    let result: ScheduleImportResult | undefined;

    service.importFile(file).subscribe((r) => (result = r));

    const request = http.expectOne(`${baseUrl}/import`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body instanceof FormData).toBeTrue();
    expect((request.request.body as FormData).get('file')).toBe(file);

    const response: ScheduleImportResult = { imported: 3, errors: [] };
    request.flush(response);

    expect(result).toEqual(response);
  });

  it('treats a 400 response with a per-line error list as a normal result, not a thrown error', () => {
    const file = new File(['continut'], 'orar.csv', { type: 'text/csv' });
    let result: ScheduleImportResult | undefined;
    let failed = false;

    service.importFile(file).subscribe({
      next: (r) => (result = r),
      error: () => (failed = true),
    });

    const response: ScheduleImportResult = {
      imported: 0,
      errors: [{ line: 2, message: 'Sala X nu există.' }],
    };
    http.expectOne(`${baseUrl}/import`).flush(response, { status: 400, statusText: 'Bad Request' });

    expect(failed).toBeFalse();
    expect(result).toEqual(response);
  });

  it('passes on a plain-text 400 error (e.g. an empty file) as a thrown error', () => {
    const file = new File([''], 'orar.csv', { type: 'text/csv' });
    let message = '';

    service.importFile(file).subscribe({ error: (err: { error: string }) => (message = err.error) });

    http
      .expectOne(`${baseUrl}/import`)
      .flush('Fișierul este gol.', { status: 400, statusText: 'Bad Request' });

    expect(message).toBe('Fișierul este gol.');
  });

  it('requests the teacher .ics calendar as a blob, with the semester as a query param', () => {
    let result: Blob | undefined;

    service.downloadTeacherIcs(7, '2026-1').subscribe((blob) => (result = blob));

    const request = http.expectOne(`${baseUrl}/ics/teacher/7?semester=2026-1`);
    expect(request.request.method).toBe('GET');
    const icsBlob = new Blob(['BEGIN:VCALENDAR'], { type: 'text/calendar' });
    request.flush(icsBlob);

    expect(result).toBe(icsBlob);
  });

  it('requests the room .ics calendar as a blob, with the semester as a query param', () => {
    let result: Blob | undefined;

    service.downloadRoomIcs(12, '2027-2').subscribe((blob) => (result = blob));

    const request = http.expectOne(`${baseUrl}/ics/room/12?semester=2027-2`);
    expect(request.request.method).toBe('GET');
    const icsBlob = new Blob(['BEGIN:VCALENDAR'], { type: 'text/calendar' });
    request.flush(icsBlob);

    expect(result).toBe(icsBlob);
  });
});
