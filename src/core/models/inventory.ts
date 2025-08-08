import type { Bottle } from "./labelBottle";
import type { Station } from "./station";

export interface Inventory {
  id: number;
  lastUseML: number;
  remainingML: number;
  status: InventoryStatus;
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

export enum InventoryStatus {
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

export const statusColors = {
  [InventoryStatus.NEW]: "bg-green-100 text-green-800",
  [InventoryStatus.CHECK_OUT]: "bg-yellow-100 text-yellow-800",
  [InventoryStatus.CHECK_IN]: "bg-blue-100 text-blue-800",
  [InventoryStatus.BROKEN]: "bg-red-100 text-red-800",
  [InventoryStatus.COURTESY]: "bg-purple-100 text-purple-800",
  [InventoryStatus.FINISHED]: "bg-gray-100 text-gray-800",
};

export const statusLabels = {
  [InventoryStatus.NEW]: "New",
  [InventoryStatus.CHECK_OUT]: "Checked Out",
  [InventoryStatus.CHECK_IN]: "Checked In",
  [InventoryStatus.BROKEN]: "Broken",
  [InventoryStatus.COURTESY]: "Courtesy",
  [InventoryStatus.FINISHED]: "Finished",
};

export const readingLabels = {
  [ReadingType.AUTOMATIC]: "Automatic",
  [ReadingType.MANUAL]: "Manual",
};
