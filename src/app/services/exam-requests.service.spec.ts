import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ExamRequest } from '../models/exam-request.model';
import { ExamRequestsService } from './exam-requests.service';

describe('ExamRequestsService', () => {
  const baseUrl = `${environment.apiUrl}/examrequests`;
  const examRequest: ExamRequest = {
    examRequestId: 4,
    groupLeaderUserId: 5,
    roomId: 3,
    subject: 'Ingineria Programelor',
    groupCode: '3141A',
    studentCount: 28,
    startTime: '2026-12-10T09:00:00',
    endTime: '2026-12-10T11:00:00',
    state: 'pending',
    createdAt: '2026-11-19T08:00:00',
  };

  let service: ExamRequestsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ExamRequestsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads all requests with GET /examrequests', () => {
    let result: ExamRequest[] = [];
    service.getAll().subscribe((requests) => (result = requests));

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('GET');
    request.flush([examRequest]);

    expect(result).toEqual([examRequest]);
  });

  it('loads one request with GET /examrequests/{id}', () => {
    let result: ExamRequest | undefined;
    service.getById(4).subscribe((value) => (result = value));

    const request = http.expectOne(`${baseUrl}/4`);
    expect(request.request.method).toBe('GET');
    request.flush(examRequest);

    expect(result).toEqual(examRequest);
  });

  it('creates a request with POST /examrequests', () => {
    const body = {
      groupLeaderUserId: 5,
      roomId: 3,
      subject: 'Ingineria Programelor',
      groupCode: '3141A',
      studentCount: 28,
      startTime: '2026-12-10T09:00:00',
      endTime: '2026-12-10T11:00:00',
    };
    let result: ExamRequest | undefined;
    service.create(body).subscribe((value) => (result = value));

    const request = http.expectOne(baseUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush(examRequest);

    expect(result).toEqual(examRequest);
  });

  it('reviews a request with POST /examrequests/{id}/review', () => {
    const body = { reviewedByUserId: 1, approve: false, comment: 'Sala este ocupată.' };
    let result: ExamRequest | undefined;
    service.review(4, body).subscribe((value) => (result = value));

    const request = http.expectOne(`${baseUrl}/4/review`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush({ ...examRequest, state: 'rejected' });

    expect(result?.state).toBe('rejected');
  });
});
