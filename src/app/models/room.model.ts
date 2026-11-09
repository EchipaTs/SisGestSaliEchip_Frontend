export interface Resource {
  resourceId: number;
  name: string;
  description?: string | null;
  isActive: boolean;
}

export interface Room {
  resourceId: number;
  capacity: number;
  building: string;
  resource: Resource | null;
}

export interface CreateRoomRequest {
  capacity: number;
  building: string;
  resource: { name: string; description?: string | null };
}

export interface UpdateRoomRequest {
  resourceId: number;
  capacity: number;
  building: string;
  resource: Resource;
}