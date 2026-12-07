// Pagina de sincronizare a cadrelor didactice și a orarului (import CSV + export calendar .ics)
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ScheduleImportResult } from '../models/schedule-sync.model';
import { SCHEDULE_IMPORT_CSV_HEADER } from '../models/schedule-sync.model';
import { ScheduleSyncService } from '../services/schedule-sync.service';
import { downloadTextFile } from '../shared/file-download';
import { buildIcsCalendarForProfessor } from './ics-calendar';

const SAMPLE_CSV = [
  SCHEDULE_IMPORT_CSV_HEADER,
  'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Ingineria programelor,C201,Luni,10:00,12:00',
  'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Baze de date,C305,Joi,08:00,10:00',
  'Maria Ionescu,maria.ionescu@usv.ro,Calculatoare,Rețele de calculatoare,C101,Marți,12:00,14:00',
].join('\n');

@Component({
  selector: 'app-schedule-sync',
  imports: [FormsModule],
  templateUrl: './schedule-sync.component.html',
  styleUrl: './schedule-sync.component.scss',
})
export class ScheduleSyncComponent {
  private readonly scheduleSyncService = inject(ScheduleSyncService);

  readonly selectedFileName = signal('');
  readonly result = signal<ScheduleImportResult | null>(null);
  readonly isImporting = signal(false);
  readonly fileErrorMessage = signal('');
  readonly selectedProfessorEmail = signal('');

  readonly professors = computed(() => {
    const entries = this.result()?.entries ?? [];
    const byEmail = new Map<string, string>();
    for (const entry of entries) {
      if (!byEmail.has(entry.professorEmail)) {
        byEmail.set(entry.professorEmail, entry.professorName);
      }
    }
    return [...byEmail.entries()]
      .map(([professorEmail, professorName]) => ({ professorEmail, professorName }))
      .sort((a, b) => a.professorName.localeCompare(b.professorName, 'ro'));
  });

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.fileErrorMessage.set('');
    this.selectedFileName.set(file.name);
    this.isImporting.set(true);

    const reader = new FileReader();
    reader.onload = () => {
      const csvText = typeof reader.result === 'string' ? reader.result : '';
      this.scheduleSyncService.importFromCsv(csvText).subscribe((result) => {
        this.result.set(result);
        this.selectedProfessorEmail.set(this.professors()[0]?.professorEmail ?? '');
        this.isImporting.set(false);
      });
    };
    reader.onerror = () => {
      this.fileErrorMessage.set('Fișierul nu a putut fi citit. Încearcă din nou.');
      this.isImporting.set(false);
    };
    reader.readAsText(file);

    input.value = '';
  }

  downloadSampleCsv(): void {
    downloadTextFile(SAMPLE_CSV, 'model-import-orar.csv', 'text/csv;charset=utf-8');
  }

  downloadIcsForSelectedProfessor(): void {
    const entries = this.result()?.entries ?? [];
    const email = this.selectedProfessorEmail();
    if (!email) {
      return;
    }
    const ics = buildIcsCalendarForProfessor(entries, email);
    const fileName = `orar-${email.split('@')[0]}.ics`;
    downloadTextFile(ics, fileName, 'text/calendar;charset=utf-8');
  }

  reset(): void {
    this.result.set(null);
    this.selectedFileName.set('');
    this.selectedProfessorEmail.set('');
    this.fileErrorMessage.set('');
  }
}
