import React, { createContext, useState, useCallback, useContext, useRef } from "react";
import PointSaleService from "@/services/pointSaleService";
import type {
  PointSale,
  CreatePointSaleDTO,
  FilterPointSalesDto,
  UpdatePointSaleDTO,
} from "@/core/models/point-sale";
import type { PaginationState as LibPaginationState } from "@/lib/utils/pagination.types";

export interface PaginationState extends LibPaginationState {}

interface PointSaleContextType {
  pointSales: PointSale[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createPointSale: (data: CreatePointSaleDTO) => Promise<any | undefined>;
  fetchPointSale: (id: number) => Promise<any>;
  updatePointSale: (id: number, data: Partial<UpdatePointSaleDTO>) => Promise<any | undefined>;
  deletePointSale: (id: number) => Promise<void>;
  fetchPaginatedPointSales: (filters?: Partial<FilterPointSalesDto> & { page?: number; limit?: number }) => Promise<void>;
  refreshData: (options?: { page?: number; limit?: number; filters?: Partial<FilterPointSalesDto> }) => Promise<void>;
  clearMessages: () => void;
  currentFilters: Partial<FilterPointSalesDto> & { page?: number; limit?: number };
  updateFilters: (newFilters: Partial<FilterPointSalesDto> & { page?: number; limit?: number }) => void;
}

const pointSaleService = new PointSaleService();

export const PointSaleContext = createContext<PointSaleContextType | undefined>(undefined);

export function PointSaleProvider({ children }: { children: React.ReactNode }) {
  const [pointSales, setPointSales] = useState<PointSale[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    totalItems: 0,
    itemsPerPage: 10,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  } as PaginationState);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [currentFilters, setCurrentFilters] = useState<Partial<FilterPointSalesDto> & { page?: number; limit?: number }>({
    search: "",
    page: 1,
    limit: 10,
  });

  const lastRequestIdRef = useRef(0);
  const isUpdatingRef = useRef(false);
  const filtersRef = useRef(currentFilters);

  React.useEffect(() => {
    filtersRef.current = currentFilters;
  }, [currentFilters]);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  const updateFilters = useCallback((newFilters: Partial<FilterPointSalesDto> & { page?: number; limit?: number }) => {
    setCurrentFilters((prev) => {
      const resetPage = newFilters.search !== undefined || (newFilters as any).name !== undefined;
      return {
        ...prev,
        ...newFilters,
        page: resetPage ? 1 : newFilters.page ?? prev.page,
      };
    });
  }, []);

  const fetchPaginatedPointSales = useCallback(async (explicitFilters?: Partial<FilterPointSalesDto> & { page?: number; limit?: number }) => {
    if (isUpdatingRef.current) return;
    isUpdatingRef.current = true;

    const requestId = ++lastRequestIdRef.current;
    clearMessages();

    try {
      setLoading(true);

      const filtersToUse = explicitFilters || filtersRef.current;

      const cleaned = Object.fromEntries(
        Object.entries(filtersToUse).filter(([, v]) => v !== undefined && v !== "" && v !== null)
      );

      const resp: any = await pointSaleService.getPointSale(cleaned as any);

      if (requestId !== lastRequestIdRef.current) return;

      setPointSales(resp.items || []);
      setPagination(resp.pagination || ({} as PaginationState));
    } catch (err: any) {
      if (requestId === lastRequestIdRef.current) {
        setError(err?.message || "Error fetching point sales");
        console.error("Error fetching point sales:", err);
      }
    } finally {
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
      isUpdatingRef.current = false;
    }
  }, [clearMessages]);

  const createPointSale = useCallback(async (data: CreatePointSaleDTO) => {
    setLoading(true);
    clearMessages();
    try {
      const created = await pointSaleService.createPointSale(data);
      setTimeout(() => fetchPaginatedPointSales(), 0);
      setSuccessMessage("Point sale created successfully");
      return created;
    } catch (err) {
      setError("Error creating point sale");
      console.error("Error creating point sale:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedPointSales, clearMessages]);

  const fetchPointSale = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      const item = await pointSaleService.fetchPointSaleId(id);
      setSuccessMessage("Point sale fetched successfully");
      return item;
    } catch (err) {
      setError("Error fetching point sale");
      console.error("Error fetching point sale:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const updatePointSale = useCallback(async (id: number, data: Partial<UpdatePointSaleDTO>) => {
    setLoading(true);
    clearMessages();
    try {
      const updated = await pointSaleService.updatePointSale(id, data);
      setTimeout(() => fetchPaginatedPointSales(), 0);
      setSuccessMessage("Point sale updated successfully");
      return updated;
    } catch (err) {
      setError("Error updating point sale");
      console.error("Error updating point sale:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedPointSales, clearMessages]);

  const deletePointSale = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      await pointSaleService.deletePointSale(id);
      setTimeout(() => fetchPaginatedPointSales(), 0);
      setSuccessMessage("Point sale deleted successfully");
    } catch (err) {
      setError("Error deleting point sale");
      console.error("Error deleting point sale:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedPointSales, clearMessages]);

  const refreshData = useCallback(async (options?: { page?: number; limit?: number; filters?: Partial<FilterPointSalesDto> }) => {
    if (options?.filters || options?.page || options?.limit) {
      const merged = { ...filtersRef.current, ...options.filters, page: options.page, limit: options.limit };
      setCurrentFilters(merged);
      return fetchPaginatedPointSales(merged as any);
    }
    return fetchPaginatedPointSales();
  }, [fetchPaginatedPointSales]);

  const value = React.useMemo(() => ({
    pointSales,
    pagination,
    loading,
    error,
    successMessage,
    createPointSale,
    fetchPointSale,
    updatePointSale,
    deletePointSale,
    fetchPaginatedPointSales,
    refreshData,
    clearMessages,
    currentFilters,
    updateFilters,
  }), [
    pointSales, pagination, loading, error, successMessage,
    createPointSale, fetchPointSale, updatePointSale, deletePointSale,
    fetchPaginatedPointSales, refreshData, currentFilters, updateFilters,
  ]);

  return <PointSaleContext.Provider value={value}>{children}</PointSaleContext.Provider>;
}

export function usePointSales() {
  const ctx = useContext(PointSaleContext);
  if (!ctx) throw new Error("usePointSales must be used within a PointSaleProvider");
  return ctx;
}