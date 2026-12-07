// Sincronizarea cadrelor didactice și a orarului (versiunea 1.0)
//
// TODO (integrare backend): în această etapă parsarea și validarea se fac local, în browser.
// Când va exista endpoint-ul backend dedicat (ex. POST /schedule-sync/import), metoda
// importFromCsv va trimite fișierul către server și va întoarce rezultatul deja validat acolo,
// fără să schimbe interfața folosită de componentă.
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ScheduleImportResult } from '../models/schedule-sync.model';
import { parseScheduleImportCsv } from '../schedule-sync/schedule-import';

@Injectable({ providedIn: 'root' })
export class ScheduleSyncService {
  importFromCsv(csvText: string): Observable<ScheduleImportResult> {
    return of(parseScheduleImportCsv(csvText));
  }
}
