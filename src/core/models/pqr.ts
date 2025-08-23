export interface pqrCreate {
  message?: string,
  upc: string,
  bottle_name: string,
  bottle_brand: string,
  bottle_type: string,
  bottle_category: string,
  bottle_volume_ml: number,
  bottle_height_cm: number,
  bottle_color: string,
  bottle_country: string,
  bottle_manufacture: string,
  bottle_retail_price: number
}
export interface pqrUpdate {
  message?: string,
  upc?: string,
  bottle_name?: string,
  bottle_brand?: string,
  bottle_type?: string,
  bottle_category?: string,
  bottle_volume_ml?: number,
  bottle_height_cm?: number,
  bottle_color?: string,
  bottle_country?: string,
  bottle_manufacture?: string,
  bottle_retail_price?: number
  status?: PqrStatus
}

export enum PqrStatus {
  PENDING = "PENDING",
  APROVED = "APPROVED",
  REJECTED = "REJECTED"
}

export interface PaginatedPqrQuery {
  id_client?: number;
  status?: string;
  upc?: string;
  search?: string;
  activatePaginated?: boolean;
  page?: number;
  limit?: number;
}