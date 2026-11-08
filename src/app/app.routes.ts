import { Routes } from '@angular/router';
import { RoomsListComponent } from './rooms/rooms-list/rooms-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'rooms', pathMatch: 'full' },
  { path: 'rooms', component: RoomsListComponent }
];
