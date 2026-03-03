export interface UserSummary {
  id: number;
  name: string;
  lastName?: string;
  email?: string;
}

export interface StationSummary {
  id: number;
  type?: string;
  id_user?: number;
  is_active?: boolean;
}

export interface PhysicalInventorySummary {
  id: number;
  name: string;
  date: string; // ISO
  time?: string;
  is_baseline: boolean;
  id_user: number;
  id_station?: number | null;
  createdAt: string;
  user?: UserSummary | null;
  station?: StationSummary | null;
  _count?: { details: number };
  // summary opcional (totalItems, totalQuantity, totalCost, totalValue) provisto por el backend
  summary?: {
    totalItems: number;
    totalQuantity: number;
    totalCost: number;
    totalValue: number;
  } | null;
}
