import { TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  it('shows the Romanian label and a class for the status', async () => {
    await TestBed.configureTestingModule({ imports: [StatusBadgeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('status', 'pending');
    fixture.detectChanges();

    const badge = (fixture.nativeElement as HTMLElement).querySelector('.status-badge');
    expect(badge?.textContent).toBe('În așteptare');
    expect(badge?.classList).toContain('status-badge--pending');

    fixture.componentRef.setInput('status', 'approved');
    fixture.detectChanges();
    expect(badge?.textContent).toBe('Aprobată');
    expect(badge?.classList).toContain('status-badge--approved');
  });
});
