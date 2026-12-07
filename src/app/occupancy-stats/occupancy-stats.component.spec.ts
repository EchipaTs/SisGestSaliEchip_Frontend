import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OccupancyStatsComponent } from './occupancy-stats.component';

describe('OccupancyStatsComponent', () => {
  let fixture: ComponentFixture<OccupancyStatsComponent>;
  let component: OccupancyStatsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OccupancyStatsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(OccupancyStatsComponent);
    component = fixture.componentInstance;
  });

  it('starts with no filters applied and no stats loaded', () => {
    expect(component.building()).toBe('');
    expect(component.minCapacity()).toBe(0);
    expect(component.stats()).toEqual([]);
    expect(component.hasSearched()).toBeFalse();
  });

  it('sums the reserved hours of all rooms in the report', () => {
    component.stats.set([
      {
        resourceId: 1,
        roomName: 'C201',
        building: 'A',
        capacity: 30,
        reservedHours: 10,
        availableHours: 60,
        occupancyRate: 10 / 60,
      },
      {
        resourceId: 2,
        roomName: 'C305',
        building: 'A',
        capacity: 20,
        reservedHours: 5,
        availableHours: 60,
        occupancyRate: 5 / 60,
      },
    ]);

    expect(component.totalReservedHours()).toBe(15);
  });

  it('resets the filters to their default values', () => {
    component.building.set('A');
    component.minCapacity.set(40);

    component.resetFilters();

    expect(component.building()).toBe('');
    expect(component.minCapacity()).toBe(0);
  });
});
