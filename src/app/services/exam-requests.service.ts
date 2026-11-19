import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CreateExamRequestRequest,
  ExamRequest,
  ReviewExamRequestRequest,
} from '../models/exam-request.model';

@Injectable({ providedIn: 'root' })
export class ExamRequestsService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/examrequests`;

  getAll(): Observable<ExamRequest[]> {
    return this.http.get<ExamRequest[]>(this.baseUrl);
  }

  getById(id: number): Observable<ExamRequest> {
    return this.http.get<ExamRequest>(`${this.baseUrl}/${id}`);
  }

  create(request: CreateExamRequestRequest): Observable<ExamRequest> {
    return this.http.post<ExamRequest>(this.baseUrl, request);
  }

  review(id: number, request: ReviewExamRequestRequest): Observable<ExamRequest> {
    return this.http.post<ExamRequest>(`${this.baseUrl}/${id}/review`, request);
  }
}
