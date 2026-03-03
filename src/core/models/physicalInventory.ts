import type { CategoryBottleClient, TypeBottleClient } from "./bottle";

/**
 * Bottle summary for PhysicalInventory details
 */
export interface BottleSummary {
  id: number;
  name?: string;
  category?: string;
  type?: string;
  barcode?: string;
  photo?: string;
  brand?: string;
}

/**
 * PhysicalInventory detail line - one bottle entry in an inventory
 */
export interface PhysicalInventoryDetail {
  id?: number;
  id_physical_inventory?: number;
  id_bottle: number;
  quantity: number;
  cost?: number;       // unitario ingresado por usuario
  total_cost?: number; // calculado por backend = quantity * cost
  bottle?: BottleSummary;
}

/**
 * PhysicalInventory entity - represents a physical inventory header with multiple details
 */
export interface PhysicalInventory {
  id: number;
  name: string;           // generado si no se envía
  date: string;           // "YYYY-MM-DD" (front) -> backend combina con time
  time: string;           // "HH:mm"
  is_baseline: boolean;
  id_station?: number;    // estación asociada al inventario
  id_user?: number;       // preferible tomar del token; enviar solo si backend lo exige
  createdAt?: string;
  details?: PhysicalInventoryDetail[];
  user?: { id: number; name?: string; email?: string; lastName?: string };
  station?: { id: number; type?: string; id_user?: number; is_active?: boolean };
  
  // Campos para el nuevo formato de lista con resúmenes (PhysicalInventorySummary)
  _count?: { details: number };
  summary?: {
    totalItems: number;
    totalQuantity: number;
    totalCost: number;
    totalValue: number;
  } | null;
}

/**
 * DTO for creating a new PhysicalInventory record
 */
export interface CreatePhysicalInventoryDto {
  name?: string;
  date: string;           // "YYYY-MM-DD"
  time: string;           // "HH:mm"
  is_baseline?: boolean;
  id_station?: number;
  id_user?: number;
  details: Array<{
    id_bottle: number;
    quantity: number;
    cost?: number;
  }>;
}

/**
 * DTO for updating an existing PhysicalInventory record
 */
export interface UpdatePhysicalInventoryDto extends Partial<CreatePhysicalInventoryDto> {
  // Puede actualizar header y/o details. Para details enviar array (reemplazo o según convención backend).
}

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
  id_station?: number;
  is_baseline?: boolean;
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
