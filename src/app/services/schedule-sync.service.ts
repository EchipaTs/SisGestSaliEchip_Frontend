// Sincronizarea orarului cadrelor didactice: import CSV + export .ics (apelează backend-ul real)
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { ScheduleImportResult } from '../models/schedule-sync.model';

// POST /api/schedule/import întoarce 400 atât când fișierul e complet invalid (mesaj simplu,
// ex. "Fișierul este gol."), cât și când conține linii cu erori (un ScheduleImportResult cu
// errors nevid - acela nu e o eroare neașteptată, ci rezultatul normal al validării).
function isScheduleImportResult(value: unknown): value is ScheduleImportResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Partial<ScheduleImportResult>).imported === 'number' &&
    Array.isArray((value as Partial<ScheduleImportResult>).errors)
  );
}

@Injectable({ providedIn: 'root' })
export class ScheduleSyncService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/schedule`;

  importFile(file: File): Observable<ScheduleImportResult> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<ScheduleImportResult>(`${this.baseUrl}/import`, formData).pipe(
      catchError((err: HttpErrorResponse) => {
        if (isScheduleImportResult(err.error)) {
          return of(err.error);
        }
        return throwError(() => err);
      }),
    );
  }

  downloadTeacherIcs(userId: number, semester: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/ics/teacher/${userId}`, {
      params: { semester },
      responseType: 'blob',
    });
  }

  downloadRoomIcs(roomId: number, semester: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/ics/room/${roomId}`, {
      params: { semester },
      responseType: 'blob',
    });
  }
}
