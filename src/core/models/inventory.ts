export interface Inventory {
  id: number;
  id_bottle?: number;
  lastUseML: number;
  remainingML: number;
  status: StatusInventory;
  id_user: number;
  sale_price: number;
  discharge_date: string;
  discharge_time: string;
  QRCode: string;
  reading_type: ReadingType;
  barcode: string;
  photo: string;
  cost: number;
  current_cost: number;
  id_station: number;
  createdAt?: string;
  updatedAt?: string;
  bottle?: {
    id: number;
    name: string;
    type: string;
    category: string;
    brand: string;
    color: string;
    milliliters: number;
    height: number;
    countryOfOrigin: string;
    manufacture: string;
    barcode: string;
    QRCode: string;
    productionDate: string;
    photo: string;
    cost: number;
    container: string;
    retailPrice: number;
    id_user: number;
    global_id: number;
  };
  station?: {
    id: number;
    type: string;
    id_user: number;
    shedule: string;
    days_attention: string;
  };
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface FilterInventoryDto {
  id_bottle?: number;
  id_station?: number;
  status?: string;
  discharge_date?: string;
  search?: string;
  activatePaginated?: boolean;
}

export interface createInventory{
  id_bottle: number;
  reading_type: ReadingType;
  id_station: number;
  quantity: number;
  sale_price: number;
  cost: number;
}

export enum StatusInventory {
  NEW = "NEW", // Nuevo inventario
  CHECK_OUT = "CHECK_OUT", // Sacado del inventario
  CHECK_IN = "CHECK_IN", // Devuelto al inventario
  BROKEN = "BROKEN", // Botella rota
  COURTESY = "COURTESY", // Botella de cortesía
  FINISHED = "FINISHED", // Botella terminada
}

export enum ReadingType {
  AUTOMATIC = "AUTOMATIC", // Lectura automática
  MANUAL = "MANUAL", // Lectura manual
}
