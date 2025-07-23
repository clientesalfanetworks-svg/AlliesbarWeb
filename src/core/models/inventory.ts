import type { Bottle } from "./labelBottle";

export interface Inventory{
    id: number;
    lastUseML: number;
    remainingML: number;
    status: StatusInventory; 
    userId: number;
    salePrice: number;
    dischargeDate: string; // YYYY-MM-DD
    dischargeTime: string; // HH:mm
    QRCode: string;
    readingType: ReadingType; 
    barcode: string;
    photo?: string; // URL to the photo
    cost: number;
    currentCost: number;
    stationId: number;
    bottle: Bottle;
    stationName?: string;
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
  MANUAL = "MANUAL" // Lectura manual
}
