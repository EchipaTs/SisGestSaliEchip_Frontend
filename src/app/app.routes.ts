import { Routes } from '@angular/router';
import { RoomsListComponent } from './rooms/rooms-list/rooms-list.component';
import { RoomCalendarComponent } from './rooms/room-calendar/room-calendar.component';
import { LoginComponent } from './auth/login/login.component';
import { ProfileComponent } from './profile/profile.component';
import { MyBookingsComponent } from './bookings/my-bookings/my-bookings.component';
import { ManageBookingsComponent } from './bookings/manage-bookings/manage-bookings.component';

export const routes: Routes = [
  { path: '', redirectTo: 'rooms', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  
  // Săli
  { path: 'rooms', component: RoomsListComponent },
  { path: 'rooms/:id/calendar', component: RoomCalendarComponent }, // Ex: /rooms/5/calendar
  
  // Profil
  { path: 'profile', component: ProfileComponent },
  
  // Rezervări
  { path: 'my-bookings', component: MyBookingsComponent }, // Pentru Sef Grupa / Cadru Didactic
  { path: 'manage-bookings', component: ManageBookingsComponent } // Pentru Secretariat
];