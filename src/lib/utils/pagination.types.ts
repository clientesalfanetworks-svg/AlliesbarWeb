export interface PaginationState {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalBottles: number;
  available: number;
  checkout: number;
  others: number;
  totalValue?: number;
  currentCost?: number;
  nextPages?: number;
}
