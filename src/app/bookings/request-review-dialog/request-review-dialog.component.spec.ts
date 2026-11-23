import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ExamRequest } from '../../models/exam-request.model';
import { AuthService } from '../../services/auth.service';
import { ExamRequestsService } from '../../services/exam-requests.service';
import { RequestRow } from '../request-rows';
import { RequestReviewDialogComponent } from './request-review-dialog.component';

const REQUEST: ExamRequest = {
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

const ROW: RequestRow = {
  request: REQUEST,
  roomName: 'C101',
  leaderName: 'Ana Pop',
  interval: '10.12.2026, 09:00–11:00',
  isPending: true,
};

describe('RequestReviewDialogComponent', () => {
  let fixture: ComponentFixture<RequestReviewDialogComponent>;
  let component: RequestReviewDialogComponent;
  let element: HTMLElement;
  let examRequestsService: jasmine.SpyObj<ExamRequestsService>;
  let reviewed: ExamRequest[] = [];

  function setup(approve: boolean): void {
    examRequestsService = jasmine.createSpyObj<ExamRequestsService>('ExamRequestsService', [
      'review',
    ]);
    examRequestsService.review.and.returnValue(
      of({ ...REQUEST, state: approve ? 'approved' : 'rejected' }),
    );

    TestBed.configureTestingModule({
      imports: [RequestReviewDialogComponent],
      providers: [
        { provide: ExamRequestsService, useValue: examRequestsService },
        { provide: AuthService, useValue: { currentUser: () => ({ userId: 1 }) } },
      ],
    });

    reviewed = [];
    fixture = TestBed.createComponent(RequestReviewDialogComponent);
    fixture.componentRef.setInput('row', ROW);
    fixture.componentRef.setInput('approve', approve);
    component = fixture.componentInstance;
    component.reviewed.subscribe((request) => reviewed.push(request));
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  describe('approving', () => {
    beforeEach(() => setup(true));

    it('shows the request and an optional comment', () => {
      expect(element.textContent).toContain('Aprobi cererea?');
      expect(element.textContent).toContain('Ingineria Programelor · grupa 3141A');
      expect(element.textContent).toContain('Sala C101');
      expect(element.textContent).toContain('Comentariu (opțional)');
    });

    it('approves without a comment, as the logged in secretariat user', () => {
      component.save();

      expect(examRequestsService.review).toHaveBeenCalledWith(4, {
        reviewedByUserId: 1,
        approve: true,
        comment: null,
      });
      expect(reviewed.length).toBe(1);
      expect(reviewed[0].state).toBe('approved');
    });

    it('sends the trimmed comment', () => {
      component.form.setValue({ comment: '  Sală pregătită.  ' });
      component.save();

      expect(examRequestsService.review.calls.mostRecent().args[1].comment).toBe('Sală pregătită.');
    });

    it('shows the server error and stays open', () => {
      examRequestsService.review.and.returnValue(
        throwError(
          () =>
            new HttpErrorResponse({ status: 400, error: 'Intervalul a fost rezervat între timp.' }),
        ),
      );

      component.save();
      fixture.detectChanges();

      expect(reviewed.length).toBe(0);
      expect(component.isSaving()).toBeFalse();
      expect(element.textContent).toContain('Intervalul a fost rezervat între timp.');
    });

    it('closes without saving on cancel', () => {
      let cancelled = 0;
      component.cancelled.subscribe(() => cancelled++);
      component.cancel();

      expect(cancelled).toBe(1);
      expect(examRequestsService.review).not.toHaveBeenCalled();
    });
  });

  describe('rejecting', () => {
    beforeEach(() => setup(false));

    it('asks for the reason', () => {
      expect(element.textContent).toContain('Respingi cererea?');
      expect(element.textContent).toContain('Motivul respingerii');
    });

    it('does not reject without a reason', () => {
      component.form.setValue({ comment: '   ' });
      component.save();
      fixture.detectChanges();

      expect(examRequestsService.review).not.toHaveBeenCalled();
      expect(element.textContent).toContain('Scrie motivul respingerii.');
    });

    it('rejects with the reason', () => {
      component.form.setValue({ comment: 'Sala este ocupată.' });
      component.save();

      expect(examRequestsService.review).toHaveBeenCalledWith(4, {
        reviewedByUserId: 1,
        approve: false,
        comment: 'Sala este ocupată.',
      });
      expect(reviewed[0].state).toBe('rejected');
    });
  });
});
