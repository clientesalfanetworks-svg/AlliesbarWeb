export interface Station {
  id?: number;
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


// respuesta de creación de estación
//{
//   "station": {
//     "id": 8,
//     "type": "Pisina 1",
//     "id_user": 3,
//     "is_active": true,
//     "shedule": "Monday to Friday, 9 AM to 5 PM",
//     "days_attention": "Monday, Tuesday, Wednesday, Thursday, Friday"
//   },
//   "jobId": "create-station-78-8-1759865914282",
//   "status": "PENDING"
// }

// /station/create-status/create-station-78-8-1759865914282'
// respuesta de progreso de creación de estación
//   "status": "PROCESSING",
//   "progress": 20,
//   "startedAt": "2025-10-07T19:38:34.285Z",
//   "results": {
//     "created": 3627,
//     "failed": 0,
//     "total": 18137
//   }
// }

// /station/create-status/create-station-78-8-1759865914282'
