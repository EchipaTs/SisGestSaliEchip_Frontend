import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { LoginComponent } from './auth/login/login.component';
import { ManageRequestsComponent } from './bookings/manage-requests/manage-requests.component';
import { MyBookingsComponent } from './bookings/my-bookings/my-bookings.component';
import { RoomCalendarComponent } from './bookings/room-calendar/room-calendar.component';
import { authGuard, guestGuard, homeGuard, roleGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { UsersListComponent } from './users/users-list/users-list.component';
import { USER_ROLE } from './models/enums';
import { OccupancyStatsComponent } from './occupancy-stats/occupancy-stats.component';
import { ProfileComponent } from './profile/profile.component';
import { RoomDetailsComponent } from './rooms/room-details/room-details.component';
import { RoomsCatalogComponent } from './rooms/rooms-catalog/rooms-catalog.component';
import { ScheduleSyncComponent } from './schedule-sync/schedule-sync.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard], title: 'Autentificare' },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', canActivate: [homeGuard], children: [] },
      {
        path: 'admin',
        component: AdminDashboardComponent,
        canActivate: [roleGuard(USER_ROLE.SECRETARIAT)],
        title: 'Panou de administrare',
      },
      { path: 'rooms', component: RoomsCatalogComponent, title: 'Săli' },
      { path: 'rooms/:id', component: RoomDetailsComponent, title: 'Detalii sală' },
      { path: 'rooms/:id/calendar', component: RoomCalendarComponent, title: 'Calendar sală' },
      { path: 'my-bookings', component: MyBookingsComponent, title: 'Rezervările mele' },
      { path: 'profile', component: ProfileComponent, title: 'Profilul meu' },
      {
        path: 'manage-requests',
        component: ManageRequestsComponent,
        canActivate: [roleGuard(USER_ROLE.SECRETARIAT)],
        title: 'Cereri de examen',
      },
      {
        path: 'users',
        component: UsersListComponent,
        canActivate: [roleGuard(USER_ROLE.SECRETARIAT)],
        title: 'Utilizatori',
      },
      {
        path: 'occupancy-stats',
        component: OccupancyStatsComponent,
        canActivate: [roleGuard(USER_ROLE.SECRETARIAT)],
        title: 'Statistici ocupare',
      },
      {
        path: 'schedule-sync',
        component: ScheduleSyncComponent,
        canActivate: [roleGuard(USER_ROLE.SECRETARIAT)],
        title: 'Sincronizare orar',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
