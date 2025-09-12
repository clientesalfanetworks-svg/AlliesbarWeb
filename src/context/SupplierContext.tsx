import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
} from "react";
import type {
  CreateSupplier,
  UpdateSupplier,
  FilterSupplier,
} from "@/core/models/suppliers";
import { suppliersService } from "@/services/suppliersService";
import type { PaginationState } from "@/lib/utils/pagination.types";

interface SupplierContextType {
  suppliers: any[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createSupplier: (data: CreateSupplier) => Promise<any | undefined>;
  fetchSupplier: (id: number) => Promise<any>;
  updateSupplier: (id: number, data: UpdateSupplier) => Promise<any | undefined>;
  deleteSupplier: (id: number) => Promise<void>;
  fetchPaginatedSuppliers: (filters?: Partial<FilterSupplier> & { page?: number; limit?: number }) => Promise<void>;
  refreshData: (options?: { page?: number; limit?: number; filters?: Partial<FilterSupplier> }) => Promise<void>;
  clearMessages: () => void;
  currentFilters: Partial<FilterSupplier> & { page?: number; limit?: number };
  updateFilters: (newFilters: Partial<FilterSupplier> & { page?: number; limit?: number }) => void;
}

export const SupplierContext = createContext<SupplierContextType | undefined>(undefined);

export function SuppliersProvider({ children }: { children: React.ReactNode }) {
  const [suppliers, setSuppliers] = useState<any[]>([]);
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

  const [currentFilters, setCurrentFilters] = useState<Partial<FilterSupplier> & { page?: number; limit?: number }>({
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

  const updateFilters = useCallback((newFilters: Partial<FilterSupplier> & { page?: number; limit?: number }) => {
    setCurrentFilters((prev) => {
      const resetPage =
        newFilters.search !== undefined ||
        newFilters.name !== undefined;
        // Remove the check for 'active' or add it to your FilterSupplier type
      const updated = {
        ...prev,
        ...newFilters,
        page: resetPage ? 1 : newFilters.page ?? prev.page,
      };
      return updated;
    });
  }, []);

  const fetchPaginatedSuppliers = useCallback(async (explicitFilters?: Partial<FilterSupplier> & { page?: number; limit?: number }) => {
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

      const resp: any = await suppliersService.getSuppliers(cleaned as any);

      if (requestId !== lastRequestIdRef.current) return;

      setSuppliers(resp.items || []);
      setPagination(resp.pagination || ({} as PaginationState));
    } catch (err) {
      if (requestId === lastRequestIdRef.current) {
        setError("Error fetching suppliers");
        console.error("Error fetching suppliers:", err);
      }
    } finally {
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
      isUpdatingRef.current = false;
    }
  }, []);

  const createSupplier = useCallback(async (data: CreateSupplier) => {
    setLoading(true);
    clearMessages();
    try {
      const created = await suppliersService.createSupplier(data);
      // refresh list async to avoid loops
      setTimeout(() => fetchPaginatedSuppliers(), 0);
      setSuccessMessage("Supplier created successfully");
      return created;
    } catch (err) {
      setError("Error creating supplier");
      console.error("Error creating supplier:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedSuppliers, clearMessages]);

  const fetchSupplier = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      const sup = await suppliersService.fetchSupplier(id);
      setSuccessMessage("Supplier fetched successfully");
      return sup;
    } catch (err) {
      setError("Error fetching supplier");
      console.error("Error fetching supplier:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const updateSupplier = useCallback(async (id: number, data: UpdateSupplier) => {
    setLoading(true);
    clearMessages();
    try {
      const updated = await suppliersService.updateSupplier(id, data);
      setTimeout(() => fetchPaginatedSuppliers(), 0);
      setSuccessMessage("Supplier updated successfully");
      return updated;
    } catch (err) {
      setError("Error updating supplier");
      console.error("Error updating supplier:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedSuppliers, clearMessages]);

  const deleteSupplier = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      await suppliersService.deleteSupplier(id);
      setTimeout(() => fetchPaginatedSuppliers(), 0);
      setSuccessMessage("Supplier deleted successfully");
    } catch (err) {
      setError("Error deleting supplier");
      console.error("Error deleting supplier:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedSuppliers, clearMessages]);

  const refreshData = useCallback(async (options?: { page?: number; limit?: number; filters?: Partial<FilterSupplier> }) => {
    if (options?.filters || options?.page || options?.limit) {
      const merged = { ...filtersRef.current, ...options.filters, page: options.page, limit: options.limit };
      return fetchPaginatedSuppliers(merged as any);
    }
    return fetchPaginatedSuppliers();
  }, [fetchPaginatedSuppliers]);

  const value = React.useMemo(() => ({
    suppliers,
    pagination,
    loading,
    error,
    successMessage,
    createSupplier,
    fetchSupplier,
    updateSupplier,
    deleteSupplier,
    fetchPaginatedSuppliers,
    refreshData,
    clearMessages,
    currentFilters,
    updateFilters,
  }), [
    suppliers, pagination, loading, error, successMessage,
    createSupplier, fetchSupplier, updateSupplier, deleteSupplier,
    fetchPaginatedSuppliers, refreshData, currentFilters, updateFilters,
  ]);

  return <SupplierContext.Provider value={value}>{children}</SupplierContext.Provider>;
}

export function useSuppliers() {
  const ctx = useContext(SupplierContext);
  if (!ctx) throw new Error("useSuppliers must be used within a SuppliersProvider");
  return ctx;
}