import type { CategoryBottleClient, TypeBottleClient } from "./bottle";

/**
 * PhysicalInventory entity - represents a physical inventory record
 */
export interface PhysicalInventory {
  id: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  quantity: number;
  cost?: number;
  id_bottle: number;
  id_user: number;
  createdAt?: string;
  updatedAt?: string;
  bottle?: {
    id: number;
    name?: string;
    brand?: string;
    category?: CategoryBottleClient | string;
    type?: TypeBottleClient | string;
    barcode?: string;
    photo?: string;
  };
  user?: {
    id: number;
    name?: string;
    email?: string;
  };
}

/**
 * DTO for creating a new PhysicalInventory record
 */
export interface CreatePhysicalInventoryDto {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  quantity: number;
  id_bottle: number;
  cost?: number;
}

/**
 * DTO for updating an existing PhysicalInventory record
 */
export type UpdatePhysicalInventoryDto = Partial<CreatePhysicalInventoryDto>;

/**
 * Filters for querying PhysicalInventory records
 */
export interface FilterPhysicalInventory {
  id?: number;
  id_user?: number;
  id_bottle?: number;
  category?: CategoryBottleClient | string;
  type?: TypeBottleClient | string;
  date_from?: string; // YYYY-MM-DD
  date_to?: string; // YYYY-MM-DD
  search?: string;
  activatePaginated?: boolean;
  page?: number;
  limit?: number;
}

/**
 * Paginated response for PhysicalInventory queries
 */
export interface PaginatedPhysicalInventoryResponse {
  data: PhysicalInventory[];
  total: number;
  page: number;
  limit: number;
  totalQuantity?: number;
  totalCost?: number;
}
