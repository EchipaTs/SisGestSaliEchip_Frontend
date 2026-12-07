// Pagina de sincronizare a orarului cadrelor didactice (import CSV + export calendar .ics)
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { USER_ROLE } from '../models/enums';
import { Room } from '../models/room.model';
import {
  SCHEDULE_IMPORT_CSV_HEADER,
  SCHEDULE_SEMESTERS,
  ScheduleImportPreview,
  ScheduleImportResult,
} from '../models/schedule-sync.model';
import { User } from '../models/user.model';
import { RoomsService } from '../services/rooms.service';
import { ScheduleSyncService } from '../services/schedule-sync.service';
import { UsersService } from '../services/users.service';
import { getBlobErrorMessage, getErrorMessage } from '../shared/error-message';
import { downloadBlob, downloadTextFile } from '../shared/file-download';
import { previewScheduleImportCsv } from './schedule-import';

const SAMPLE_CSV = [
  SCHEDULE_IMPORT_CSV_HEADER,
  'ion.popescu@usv.ro;Ingineria programelor;C201;1;10:00;12:00;2026-1',
  'ion.popescu@usv.ro;Baze de date;C305;4;08:00;10:00;2026-1',
  'maria.ionescu@usv.ro;Rețele de calculatoare;C101;2;12:00;14:00;2026-1',
].join('\n');

function roomLabel(room: Room): string {
  const name = room.resource?.name ?? `Sala #${room.resourceId}`;
  return room.building ? `${name} (${room.building})` : name;
}

@Component({
  selector: 'app-schedule-sync',
  imports: [FormsModule],
  templateUrl: './schedule-sync.component.html',
  styleUrl: './schedule-sync.component.scss',
})
export class ScheduleSyncComponent implements OnInit {
  private readonly scheduleSyncService = inject(ScheduleSyncService);
  private readonly usersService = inject(UsersService);
  private readonly roomsService = inject(RoomsService);

  readonly semesters = SCHEDULE_SEMESTERS;

  // Pasul 1: fișierul CSV și previzualizarea lui locală
  readonly selectedFile = signal<File | null>(null);
  readonly selectedFileName = signal('');
  readonly preview = signal<ScheduleImportPreview | null>(null);
  readonly fileErrorMessage = signal('');

  // Pasul 2: trimiterea fișierului către server
  readonly importResult = signal<ScheduleImportResult | null>(null);
  readonly isImporting = signal(false);
  readonly importErrorMessage = signal('');

  // Pasul 3: export calendar .ics per profesor/sală
  readonly teachers = signal<User[]>([]);
  readonly rooms = signal<Room[]>([]);
  readonly selectedTeacherUserId = signal<number | null>(null);
  readonly selectedRoomResourceId = signal<number | null>(null);
  readonly selectedSemester = signal(SCHEDULE_SEMESTERS[0].value);
  readonly isDownloadingTeacherIcs = signal(false);
  readonly isDownloadingRoomIcs = signal(false);
  readonly icsErrorMessage = signal('');

  readonly sortedTeachers = computed(() =>
    [...this.teachers()].sort((a, b) => a.name.localeCompare(b.name, 'ro')),
  );

  readonly sortedRooms = computed(() =>
    [...this.rooms()].sort(
      (a, b) =>
        a.building.localeCompare(b.building, 'ro') ||
        (a.resource?.name ?? '').localeCompare(b.resource?.name ?? '', 'ro'),
    ),
  );

  ngOnInit(): void {
    this.usersService.getAll().subscribe({
      next: (users) => this.teachers.set(users.filter((u) => u.role === USER_ROLE.TEACHER)),
      error: () => this.teachers.set([]),
    });
    this.roomsService.getAll().subscribe({
      next: (rooms) => this.rooms.set(rooms),
      error: () => this.rooms.set([]),
    });
  }

  roomLabel(room: Room): string {
    return roomLabel(room);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    this.fileErrorMessage.set('');
    this.importErrorMessage.set('');
    this.importResult.set(null);
    this.selectedFile.set(file);
    this.selectedFileName.set(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const csvText = typeof reader.result === 'string' ? reader.result : '';
      const preview = previewScheduleImportCsv(csvText);
      const byEmail = new Map(this.teachers().map((t) => [t.institutionalEmail.toLowerCase(), t.name]));
      preview.rows.forEach((row) => {
        row.professorName = byEmail.get(row.email) ?? null;
      });
      this.preview.set(preview);
    };
    reader.onerror = () => {
      this.fileErrorMessage.set('Fișierul nu a putut fi citit. Încearcă din nou.');
    };
    reader.readAsText(file);
  }

  downloadSampleCsv(): void {
    downloadTextFile(SAMPLE_CSV, 'model-import-orar.csv', 'text/csv;charset=utf-8');
  }

  importSelectedFile(): void {
    const file = this.selectedFile();
    if (!file) {
      return;
    }

    this.isImporting.set(true);
    this.importErrorMessage.set('');
    this.importResult.set(null);

    this.scheduleSyncService.importFile(file).subscribe({
      next: (result) => {
        this.importResult.set(result);
        this.isImporting.set(false);
      },
      error: (err: unknown) => {
        this.importErrorMessage.set(getErrorMessage(err));
        this.isImporting.set(false);
      },
    });
  }

  downloadIcsForSelectedTeacher(): void {
    const userId = this.selectedTeacherUserId();
    const semester = this.selectedSemester();
    if (userId === null) {
      return;
    }

    this.icsErrorMessage.set('');
    this.isDownloadingTeacherIcs.set(true);
    this.scheduleSyncService.downloadTeacherIcs(userId, semester).subscribe({
      next: (blob) => {
        downloadBlob(blob, `orar-profesor-${userId}-${semester}.ics`);
        this.isDownloadingTeacherIcs.set(false);
      },
      error: async (err: unknown) => {
        this.icsErrorMessage.set(await getBlobErrorMessage(err));
        this.isDownloadingTeacherIcs.set(false);
      },
    });
  }

  downloadIcsForSelectedRoom(): void {
    const roomId = this.selectedRoomResourceId();
    const semester = this.selectedSemester();
    if (roomId === null) {
      return;
    }

    this.icsErrorMessage.set('');
    this.isDownloadingRoomIcs.set(true);
    this.scheduleSyncService.downloadRoomIcs(roomId, semester).subscribe({
      next: (blob) => {
        downloadBlob(blob, `orar-sala-${roomId}-${semester}.ics`);
        this.isDownloadingRoomIcs.set(false);
      },
      error: async (err: unknown) => {
        this.icsErrorMessage.set(await getBlobErrorMessage(err));
        this.isDownloadingRoomIcs.set(false);
      },
    });
  }

  reset(): void {
    this.selectedFile.set(null);
    this.selectedFileName.set('');
    this.preview.set(null);
    this.fileErrorMessage.set('');
    this.importResult.set(null);
    this.importErrorMessage.set('');
  }
}
