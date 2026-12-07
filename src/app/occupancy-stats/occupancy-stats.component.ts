// Pagina de statistici de ocupare a sălilor (pentru secretariat)
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoomOccupancyStat } from '../models/occupancy.model';
import { OccupancyStatsService } from '../services/occupancy-stats.service';
import { RoomsService } from '../services/rooms.service';
import { getErrorMessage } from '../shared/error-message';
import { downloadTextFile } from '../shared/file-download';
import { distinctBuildings } from '../rooms/room-filters';
import { buildOccupancyCsv, formatPercent } from './occupancy-export';

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function firstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

@Component({
  selector: 'app-occupancy-stats',
  imports: [FormsModule],
  templateUrl: './occupancy-stats.component.html',
  styleUrl: './occupancy-stats.component.scss',
})
export class OccupancyStatsComponent implements OnInit {
  private roomsService = inject(RoomsService);
  private occupancyStatsService = inject(OccupancyStatsService);

  readonly buildings = signal<string[]>([]);
  readonly building = signal('');
  readonly minCapacity = signal(0);
  readonly from = signal(toIsoDate(firstDayOfMonth(new Date())));
  readonly to = signal(toIsoDate(new Date()));

  readonly stats = signal<RoomOccupancyStat[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly hasSearched = signal(false);

  readonly totalReservedHours = computed(() =>
    this.stats().reduce((sum, stat) => sum + stat.reservedHours, 0),
  );

  ngOnInit(): void {
    this.roomsService.getAll().subscribe({
      next: (rooms) => this.buildings.set(distinctBuildings(rooms)),
      error: () => this.buildings.set([]),
    });
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.hasSearched.set(true);
    this.occupancyStatsService
      .getStatistics({
        building: this.building(),
        minCapacity: this.minCapacity(),
        from: this.from(),
        to: this.to(),
      })
      .subscribe({
        next: (stats) => {
          this.stats.set(stats);
          this.isLoading.set(false);
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.isLoading.set(false);
        },
      });
  }

  resetFilters(): void {
    this.building.set('');
    this.minCapacity.set(0);
    this.from.set(toIsoDate(firstDayOfMonth(new Date())));
    this.to.set(toIsoDate(new Date()));
    this.load();
  }

  downloadCsv(): void {
    downloadTextFile(buildOccupancyCsv(this.stats()), 'statistici-ocupare.csv', 'text/csv;charset=utf-8');
  }

  printReport(): void {
    window.print();
  }

  readonly formatPercent = formatPercent;
}
