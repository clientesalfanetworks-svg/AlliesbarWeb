export interface PaginationInfo {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  // campos opcionales añadidos por backend
  totalQuantity?: number;
  totalCost?: number;
  totalValue?: number;
  totalRecords?: number;
}

export interface NextPage<T> {
  pageNumber: number;
  items: T[];
}

export interface PaginatedResult<T> {
  pagination: PaginationInfo;
  items: T[];
  nextPages?: NextPage<T>[];
}
