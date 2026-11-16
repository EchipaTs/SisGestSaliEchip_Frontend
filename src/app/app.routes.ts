import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { authGuard, guestGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { RoomsListComponent } from './rooms/rooms-list/rooms-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard], title: 'Autentificare' },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'rooms', pathMatch: 'full' },
      { path: 'rooms', component: RoomsListComponent, title: 'Săli' },
    ],
  },
  { path: '**', redirectTo: '' },
];
