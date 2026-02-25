import type { PhysicalInventorySummary } from './physical-inventory-general';

export interface BottleMini {
  id: number;
  name: string;
  type?: string;
  category?: string;
  brand?: string;
  color?: string;
  milliliters?: number | null;
  photo?: string | null;
  global_id?: number;
  cretedAt?: string;
}

export interface PhysicalInventoryDetailItem {
  id: number;
  id_physical_inventory: number;
  id_bottle: number;
  quantity: number;
  cost: number;
  total_cost: number;
  bottle?: BottleMini | null;
}

export interface PhysicalInventoryDetail extends PhysicalInventorySummary {
  // Cuando se solicita por id, el front recibe el header + detalles paginados
  details: PhysicalInventoryDetailItem[];
}
