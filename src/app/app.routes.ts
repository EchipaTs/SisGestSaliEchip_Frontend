import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { authGuard, guestGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { RoomsCatalogComponent } from './rooms/rooms-catalog/rooms-catalog.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard], title: 'Autentificare' },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'rooms', pathMatch: 'full' },
      { path: 'rooms', component: RoomsCatalogComponent, title: 'Săli' },
    ],
  },
  { path: '**', redirectTo: '' },
];
