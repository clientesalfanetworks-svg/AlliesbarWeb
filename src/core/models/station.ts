export interface Station {
  id: number;
  type: string;
  id_user: number;
  shedule: string;
  days_attention: string;
  is_active: boolean;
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
  statusCode?: number;
  message?: string;
  jobId?: string;
}


export interface FilterStationDto {
  search?: string;
  isActive?: boolean;
  id_station?: number;
}

//respuesta de creación de estación completada
 export interface  ResponseCreateStatusStation{ 
   status: string,
   progress: number,
   startedAt: string,
   results: {
     created: number,
     failed: number,
     total: number
   },
   completedAt: string,
   took: string
 }