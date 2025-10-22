import React, { createContext, useState, useCallback, useContext, useRef } from "react";
import { cocktailService } from "@/services/cocktail";
import type { Cocktail, CreateCocktail, FilterCocktail, UpdateCocktail } from "@/core/models/cocktail";
import type { PaginationState as LibPaginationState } from "@/lib/utils/pagination.types";


export interface PaginationState extends LibPaginationState {}

interface CocktailContextType {
  cocktails: Cocktail[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createCocktail: (data: CreateCocktail) => Promise<any | undefined>;
  fetchCocktail: (id: number) => Promise<any>;
  updateCocktail: (id: number, data: Partial<UpdateCocktail>) => Promise<any | undefined>;
  deleteCocktail: (id: number) => Promise<void>;
  fetchPaginatedCocktails: (filters?: Partial<FilterCocktail> & { page?: number; limit?: number }) => Promise<void>;
  refreshData: (options?: { page?: number; limit?: number; filters?: Partial<FilterCocktail> }) => Promise<void>;
  clearMessages: () => void;
  currentFilters: Partial<FilterCocktail> & { page?: number; limit?: number };
  updateFilters: (newFilters: Partial<FilterCocktail> & { page?: number; limit?: number }) => void;
}

export const CocktailContext = createContext<CocktailContextType | undefined>(undefined);

export function CocktailProvider({ children }: { children: React.ReactNode }) {
  const [cocktails, setCocktails] = useState<Cocktail[]>([]);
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

  const [currentFilters, setCurrentFilters] = useState<Partial<FilterCocktail> & { page?: number; limit?: number }>({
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

  const updateFilters = useCallback((newFilters: Partial<FilterCocktail> & { page?: number; limit?: number }) => {
    setCurrentFilters((prev) => {
      const resetPage = newFilters.search !== undefined || newFilters.name !== undefined;
      return {
        ...prev,
        ...newFilters,
        page: resetPage ? 1 : newFilters.page ?? prev.page,
      };
    });
  }, []);

  const fetchPaginatedCocktails = useCallback(async (explicitFilters?: Partial<FilterCocktail> & { page?: number; limit?: number }) => {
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

      const resp: any = await cocktailService.getCocktail(cleaned as any);

      if (requestId !== lastRequestIdRef.current) return;

      setCocktails(resp.items || []);
      setPagination(resp.pagination || ({} as PaginationState));
    } catch (err: any) {
      if (requestId === lastRequestIdRef.current) {
        setError(err?.message || "Error fetching cocktails");
        console.error("Error fetching cocktails:", err);
      }
    } finally {
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
      isUpdatingRef.current = false;
    }
  }, [clearMessages]);

  const createCocktail = useCallback(async (data: CreateCocktail) => {
    setLoading(true);
    clearMessages();
    try {
      const created = await cocktailService.createCocktail(data);
      setTimeout(() => fetchPaginatedCocktails(), 0);
      setSuccessMessage("Cocktail created successfully");
      return created;
    } catch (err) {
      setError("Error creating cocktail");
      console.error("Error creating cocktail:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedCocktails, clearMessages]);

  const fetchCocktail = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      const item = await cocktailService.fetchCocktailId(id);
      setSuccessMessage("Cocktail fetched successfully");
      return item;
    } catch (err) {
      setError("Error fetching cocktail");
      console.error("Error fetching cocktail:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const updateCocktail = useCallback(async (id: number, data: Partial<CreateCocktail>) => {
    setLoading(true);
    clearMessages();
    try {
      const updated = await cocktailService.updateCocktail(id, data);
      setTimeout(() => fetchPaginatedCocktails(), 0);
      setSuccessMessage("Cocktail updated successfully");
      return updated;
    } catch (err) {
      setError("Error updating cocktail");
      console.error("Error updating cocktail:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedCocktails, clearMessages]);

  const deleteCocktail = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      await cocktailService.deleteCocktail(id);
      setTimeout(() => fetchPaginatedCocktails(), 0);
      setSuccessMessage("Cocktail deleted successfully");
    } catch (err) {
      setError("Error deleting cocktail");
      console.error("Error deleting cocktail:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchPaginatedCocktails, clearMessages]);

  const refreshData = useCallback(async (options?: { page?: number; limit?: number; filters?: Partial<FilterCocktail> }) => {
    if (options?.filters || options?.page || options?.limit) {
      const merged = { ...filtersRef.current, ...options.filters, page: options.page, limit: options.limit };
      setCurrentFilters(merged);
      return fetchPaginatedCocktails(merged as any);
    }
    return fetchPaginatedCocktails();
  }, [fetchPaginatedCocktails]);

  const value = React.useMemo(() => ({
    cocktails,
    pagination,
    loading,
    error,
    successMessage,
    createCocktail,
    fetchCocktail,
    updateCocktail,
    deleteCocktail,
    fetchPaginatedCocktails,
    refreshData,
    clearMessages,
    currentFilters,
    updateFilters,
  }), [
    cocktails, pagination, loading, error, successMessage,
    createCocktail, fetchCocktail, updateCocktail, deleteCocktail,
    fetchPaginatedCocktails, refreshData, currentFilters, updateFilters,
  ]);

  return <CocktailContext.Provider value={value}>{children}</CocktailContext.Provider>;
}

export function useCocktails() {
  const ctx = useContext(CocktailContext);
  if (!ctx) throw new Error("useCocktails must be used within a CocktailProvider");
  return ctx;
}