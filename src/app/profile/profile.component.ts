import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

interface UserProfileMock {
  name: string;
  email: string;
  role: 'GroupLeader' | 'Teacher' | 'Secretariat';
  roleDisplayName: string;
  departmentOrGroup: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatDividerModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {
  private router = inject(Router);

  // MOCK DATA: Simulăm datele utilizatorului conectat
  currentUser: UserProfileMock = {
    name: 'Andrei Popescu',
    email: 'andrei.popescu@student.usv.ro',
    role: 'GroupLeader',
    roleDisplayName: 'Șef de Grupă',
    departmentOrGroup: 'Grupa 3143A - Calculatoare'
  };

  onLogout(): void {
    console.log('Utilizatorul s-a deconectat.');
    this.router.navigate(['/login']);
  }
}