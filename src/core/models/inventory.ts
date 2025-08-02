import type { Bottle } from "./labelBottle";
import type { Station } from "./station";

export interface Inventory {
  id: number;
  lastUseML: number;
  remainingML: number;
  status: StatusInventory;
  userId: number;
  sale_price: number;
  discharge_date: string; // YYYY-MM-DD
  discharge_time: string; // HH:mm
  QRCode: string;
  readingType: ReadingType;
  barcode: string;
  photo?: string; // URL to the photo
  cost: number;
  current_cost: number;
  stationId: number;
  bottle: Bottle;
  stationName?: string;
  station: Station;
}

export interface createInventory {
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
