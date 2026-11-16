import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { authGuard, guestGuard, roleGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { UsersListComponent } from './users/users-list/users-list.component';
import { USER_ROLE } from './models/enums';
import { RoomDetailsComponent } from './rooms/room-details/room-details.component';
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
      { path: 'rooms/:id', component: RoomDetailsComponent, title: 'Detalii sală' },
      {
        path: 'users',
        component: UsersListComponent,
        canActivate: [roleGuard(USER_ROLE.SECRETARIAT)],
        title: 'Utilizatori',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
