import type { CategoryBottleClient, StatusCount } from "./bottle";

export interface Inventory {
  id: number;
  id_bottle?: number;
  lastUseML: number;
  remainingML: number;
  status: InventoryStatus;
  userId: number;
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
  invoice_number?: string;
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
  supplier: {
    id: number;
    name: string;
  },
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

// 1. Primero, añadimos la interfaz para los datos del dashboard
export interface DashboardData {
  summary: {
    totalItems: number;
    stationCount: number;
    totalCategories: number;
    currentCost: number;
    totalLowStockItems: number;
  };
  statusDistribution: Array<{
    name: string;
    value: number;
    bottles: number;
    percentage: number;
    color: string;
  }>;
  categories: {
    [key: string]: {
      totalInventory: number;
      lowStockItems: number;
      currentCost: number;
    };
  };
  stationInventory: Array<{
    id_station: number;
    station: string;
    bottleCount: number;
    lowStockCount: number;
    goodLevelCount: number;
    lowLevelCount: number;
    criticalLevelCount: number;
    levelDistribution: Array<{
      name: string;
      value: number;
      percentage: number;
      color: string;
    }>;
  }>;
  parAnalysis?: {
    summary: {
      totalBottles: number;
      belowPar: number;
      onTrack: number;
      noHistory: number;
    };
    bottles: Array<{
      bottleId: number;
      name: string;
      category: string;
      stockUnits: number;
      avgUnitsPerDay: string;
      par7Units: string;
      coverageDays: number | null;
      parStatus: string;
    }>;
  };
}

export interface FilterInventoryDto {
  barcode?: string;
  id_bottle?: number;
  id_station?: number;
  status?: InventoryStatus | string;
  statusCount?: StatusCount;
  category?: CategoryBottleClient;
  discharge_date?: string;
  discharge_date_end?: string;
  search?: string;
  activatePaginated?: boolean;
  lowStock?: boolean;
  goodLevel?: boolean;
  lowLevel?: boolean;
  criticalLevel?: boolean;
  invoice_number?: string;
  sortDescending?: boolean;
}

export interface createInventory {
  id_bottle: number;
  reading_type: ReadingType;
  id_station: number;
  quantity: number;
  sale_price: number;
  cost: number;
  invoice_number?: string;
  id_supplier?: number;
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

export interface InventoryAction {
  id: number;
  action_type: Omit<InventoryStatus, "FINISHED">;
  new_ml: number;
  reading_type: ReadingType;
  movement_date: string;
  movement_time: string;
  user?: {
    name: string;
    lastName: string;
    email: string;
  };
}
