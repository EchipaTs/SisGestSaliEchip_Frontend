import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserRole } from '../../models/enums';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { MainLayoutComponent } from './main-layout.component';

describe('MainLayoutComponent', () => {
  let fixture: ComponentFixture<MainLayoutComponent>;

  function setup(role: UserRole): void {
    const user: User = { userId: 1, name: 'Ion Popescu', institutionalEmail: 'ion@usv.ro', role };
    TestBed.configureTestingModule({
      imports: [MainLayoutComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { currentUser: signal(user), role: signal(role), logout: jasmine.createSpy() },
        },
      ],
    });
    fixture = TestBed.createComponent(MainLayoutComponent);
    fixture.detectChanges();
  }

  function menuLabels(): string[] {
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('.nav-links a');
    return [...links].map((link) => link.textContent?.trim() ?? '');
  }

  it('shows the admin panel and the users page to the secretariat', () => {
    setup('secretariat');
    expect(menuLabels()).toEqual([
      'Panou',
      'Săli',
      'Rezervările mele',
      'Cereri examen',
      'Utilizatori',
      'Statistici ocupare',
      'Sincronizare orar',
    ]);
  });

  it('shows every page to the admin, same as the secretariat plus the rooms/reservations items', () => {
    setup('admin');
    expect(menuLabels()).toEqual([
      'Panou',
      'Săli',
      'Rezervările mele',
      'Cereri examen',
      'Utilizatori',
      'Statistici ocupare',
      'Sincronizare orar',
    ]);
  });

  it('shows the rooms and the own reservations to teachers', () => {
    setup('teacher');
    expect(menuLabels()).toEqual(['Săli', 'Rezervările mele']);
  });

  it('shows the rooms and the own requests to group leaders', () => {
    setup('group_leader');
    expect(menuLabels()).toEqual(['Săli', 'Cererile mele']);
  });

  it('links the name of the user to the profile page', () => {
    setup('teacher');
    const link = (fixture.nativeElement as HTMLElement).querySelector('.user-link');
    expect(link?.getAttribute('href')).toBe('/profile');
    expect(link?.textContent).toContain('Ion Popescu');
  });

  it('shows the initials and the role of the logged-in user', () => {
    setup('group_leader');
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('IP');
    expect(text).toContain('[ȘEF GRUPĂ]');
  });
});
