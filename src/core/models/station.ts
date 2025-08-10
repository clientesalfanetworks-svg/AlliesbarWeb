export interface Station {
  id?: number;
  type: string;
  id_user: number;
  shedule: string;
  days_attention: string;
  _count?: {
    inventories: number;
  };
}

export interface StationUpdate {
  type?: string;
  shedule?: string;
  days_attention?: string;
}

export interface StationCreate {
  type: string;
  shedule: string;
  days_attention: string;
}
