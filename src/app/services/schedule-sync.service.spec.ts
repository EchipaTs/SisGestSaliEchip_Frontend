import { TestBed } from '@angular/core/testing';
import { SCHEDULE_IMPORT_CSV_HEADER } from '../models/schedule-sync.model';
import { ScheduleSyncService } from './schedule-sync.service';

describe('ScheduleSyncService', () => {
  let service: ScheduleSyncService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScheduleSyncService);
  });

  it('parses the given CSV text and returns entries and errors', (done) => {
    const csv = [
      SCHEDULE_IMPORT_CSV_HEADER,
      'Ion Popescu,ion.popescu@usv.ro,Calculatoare,Ingineria programelor,C201,Luni,10:00,12:00',
    ].join('\n');

    service.importFromCsv(csv).subscribe((result) => {
      expect(result.entries.length).toBe(1);
      expect(result.errors).toEqual([]);
      done();
    });
  });
});
