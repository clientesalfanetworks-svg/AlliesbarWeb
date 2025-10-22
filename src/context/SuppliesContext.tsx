import React, { createContext, useState, useCallback, useContext, useRef } from 'react';
import { supplieService } from '@/services/supplies';
import type { CreateSupplies, FilterSupplies, TypeSupplies } from '@/core/models/supplies';
import type { PaginationState as LibPaginationState } from '@/lib/utils/pagination.types';

export interface Supply {
  id: number;
  name: string;
  type: TypeSupplies;
  expiration_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface PaginationState extends LibPaginationState {}

interface SuppliesContextType {
  supplies: Supply[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createSupply: (data: CreateSupplies) => Promise<any | undefined>;
  fetchSupply: (id: number) => Promise<any>;
  updateSupply: (id: number, data: Partial<CreateSupplies>) => Promise<any | undefined>;
  deleteSupply: (id: number) => Promise<void>;
  fetchPaginatedSupplies: (filters?: Partial<FilterSupplies> & { page?: number; limit?: number }) => Promise<void>;
  refreshData: (options?: { page?: number; limit?: number; filters?: Partial<FilterSupplies> }) => Promise<void>;
  clearMessages: () => void;
  currentFilters: Partial<FilterSupplies> & { page?: number; limit?: number };
  updateFilters: (newFilters: Partial<FilterSupplies> & { page?: number; limit?: number }) => void;
}

export const SuppliesContext = createContext<SuppliesContextType | undefined>(undefined);

export function SuppliesProvider({ children }: { children: React.ReactNode }) {
  const [supplies, setSupplies] = useState<Supply[]>([]);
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

  const [currentFilters, setCurrentFilters] = useState<Partial<FilterSupplies> & { page?: number; limit?: number }>({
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

  const updateFilters = useCallback((newFilters: Partial<FilterSupplies> & { page?: number; limit?: number }) => {
    setCurrentFilters((prev) => {
      const resetPage =
        newFilters.search !== undefined ||
        newFilters.name !== undefined;
      const updated = {
        ...prev,
        ...newFilters,
        page: resetPage ? 1 : newFilters.page ?? prev.page,
      };
      return updated;
    });
  }, []);

  const fetchPaginatedSupplies = useCallback(async (explicitFilters?: Partial<FilterSupplies> & { page?: number; limit?: number }) => {
    if (isUpdatingRef.current) return;
    isUpdatingRef.current = true;

    const requestId = ++lastRequestIdRef.current;
    clearMessages();

    try {
      setLoading(true);

      const filtersToUse = explicitFilters || filtersRef.current;

      // Remove empty values
      const cleaned = Object.fromEntries(
        Object.entries(filtersToUse).filter(([, v]) => v !== undefined && v !== "" && v !== null)
      );

      const resp: any = await supplieService.getSupplies(cleaned as any);

      if (requestId !== lastRequestIdRef.current) return;

      setSupplies(resp.items || []);
      setPagination(resp.pagination || ({} as PaginationState));
    } catch (err: any) {
      if (requestId === lastRequestIdRef.current) {
        setError(err?.message || "Error fetching supplies");
        console.error("Error fetching supplies:", err);
      }
    } finally {
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
      isUpdatingRef.current = false;
    }
  }, [clearMessages]);

  const createSupply = useCallback(async (data: CreateSupplies) => {
    setLoading(true);
    clearMessages();
    try {
      const created = await supplieService.createSupplie(data);
      // refresh list async
      setTimeout(() => fetchPaginatedSupplies(), 0);
      setSuccessMessage("Supply created successfully");
      return created;
    } catch (err) {
      setError("Error creating supply");
      console.error("Error creating supply:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedSupplies, clearMessages]);

  const fetchSupply = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      const sup = await supplieService.fetchSupplie(id);
      setSuccessMessage("Supply fetched successfully");
      return sup;
    } catch (err) {
      setError("Error fetching supply");
      console.error("Error fetching supply:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const updateSupply = useCallback(async (id: number, data: Partial<CreateSupplies>) => {
    setLoading(true);
    clearMessages();
    try {
      const updated = await supplieService.updateSupplie(id, data);
      setTimeout(() => fetchPaginatedSupplies(), 0);
      setSuccessMessage("Supply updated successfully");
      return updated;
    } catch (err) {
      setError("Error updating supply");
      console.error("Error updating supply:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedSupplies, clearMessages]);

  const deleteSupply = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      await supplieService.deleteSupplie(id);
      setTimeout(() => fetchPaginatedSupplies(), 0);
      setSuccessMessage("Supply deleted successfully");
    } catch (err) {
      setError("Error deleting supply");
      console.error("Error deleting supply:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedSupplies, clearMessages]);

  const refreshData = useCallback(async (options?: { page?: number; limit?: number; filters?: Partial<FilterSupplies> }) => {
    if (options?.filters || options?.page || options?.limit) {
      const merged = { ...filtersRef.current, ...options.filters, page: options.page, limit: options.limit };
      setCurrentFilters(merged);
      return fetchPaginatedSupplies(merged as any);
    }
    return fetchPaginatedSupplies();
  }, [fetchPaginatedSupplies]);

  const value = React.useMemo(() => ({
    supplies,
    pagination,
    loading,
    error,
    successMessage,
    createSupply,
    fetchSupply,
    updateSupply,
    deleteSupply,
    fetchPaginatedSupplies,
    refreshData,
    clearMessages,
    currentFilters,
    updateFilters,
  }), [
    supplies, pagination, loading, error, successMessage,
    createSupply, fetchSupply, updateSupply, deleteSupply,
    fetchPaginatedSupplies, refreshData, currentFilters, updateFilters,
  ]);

  return <SuppliesContext.Provider value={value}>{children}</SuppliesContext.Provider>;
}

export function useSupplies() {
  const ctx = useContext(SuppliesContext);
  if (!ctx) throw new Error("useSupplies must be used within a SuppliesProvider");
  return ctx;
}
