// Modelele pentru statisticile de ocupare a sălilor (versiunea 1.0)

export interface RoomOccupancyStat {
  resourceId: number;
  roomName: string;
  building: string;
  capacity: number;
  reservedHours: number;
  availableHours: number;
  occupancyRate: number; // 0..1 (poate depăși 1 dacă sunt rezervări în afara programului standard)
}

// Filtrele disponibile pentru raport; clădirea goală înseamnă "toate clădirile"
export interface OccupancyFilter {
  building: string;
  minCapacity: number;
  from: string; // dată calendaristică, format yyyy-MM-dd
  to: string; // dată calendaristică, format yyyy-MM-dd
}
