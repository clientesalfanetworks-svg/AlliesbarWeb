import React, { createContext, useContext, useState, useRef, useEffect } from "react";
import type {
  PhysicalInventory,
  CreatePhysicalInventoryDto,
  UpdatePhysicalInventoryDto,
  FilterPhysicalInventory,
} from "@/core/models/physicalInventory";
import { physicalInventoryService } from "@/services/physicalInventory";
import type { PaginationState } from "@/lib/utils/pagination.types";

const PHYSICAL_INVENTORY_REQUIRED_KEY = "requiresPhysicalInventory";

export interface PhysicalInventoryFilters extends FilterPhysicalInventory {
  sortBy?: string;
  page?: number;
  limit?: number;
}

interface PhysicalInventoryContextType {
  physicalInventories: PhysicalInventory[];
  pagination: PaginationState;
  totalQuantity: number;
  totalCost: number;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  currentFilters: PhysicalInventoryFilters;
  requiresPhysicalInventory: boolean; // Bloquea acceso a toda la app excepto physical-inventory
  initializing: boolean; // Indica si el contexto está verificando el estado inicial
  createPhysicalInventory: (
    data: CreatePhysicalInventoryDto
  ) => Promise<PhysicalInventory | undefined>;
  updatePhysicalInventory: (
    id: number,
    data: UpdatePhysicalInventoryDto
  ) => Promise<PhysicalInventory | undefined>;
  fetchPhysicalInventoryById: (id: number) => Promise<PhysicalInventory | undefined>;
  fetchPaginatedPhysicalInventories: (
    filters?: PhysicalInventoryFilters
  ) => Promise<{ items: PhysicalInventory[]; pagination: any }>;
  deletePhysicalInventory: (id: number) => Promise<void>;
  updateFilters: (newFilters: Partial<PhysicalInventoryFilters>) => void;
  clearMessages: () => void;
}

// Create context
export const PhysicalInventoryContext = createContext<
  PhysicalInventoryContextType | undefined
>(undefined);

// Provider component
export function PhysicalInventoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [physicalInventories, setPhysicalInventories] = useState<PhysicalInventory[]>(
    []
  );
  const [pagination, setPagination] = useState<PaginationState>({
    totalItems: 0,
    itemsPerPage: 10,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
    totalBottles: 0,
    available: 0,
    checkout: 0,
    others: 0,
  });
  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalCost, setTotalCost] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true); // Inicializando el contexto
  const [requiresPhysicalInventory, setRequiresPhysicalInventory] = useState(() => {
    // Inicializar desde localStorage
    const stored = localStorage.getItem(PHYSICAL_INVENTORY_REQUIRED_KEY);
    return stored === "true";
  });
  const [currentFilters, setCurrentFilters] = useState<PhysicalInventoryFilters>({
    search: "",
    page: 1,
    limit: 10,
    activatePaginated: true,
  });

  // Ref to control last request and avoid race conditions
  const lastRequestIdRef = useRef(0);
  const initialFetchDone = useRef(false);

  // Función para actualizar requiresPhysicalInventory y guardar en localStorage
  const updateRequiresPhysicalInventory = (value: boolean) => {

    setRequiresPhysicalInventory(value);
    localStorage.setItem(PHYSICAL_INVENTORY_REQUIRED_KEY, value.toString());
  };

  // Fetch inicial automático para verificar si requiere physical inventory
  useEffect(() => {
    if (!initialFetchDone.current) {
      initialFetchDone.current = true;
      // Hacer fetch silencioso solo para verificar el estado
      const checkInventoryStatus = async () => {
        try {
          const response = await physicalInventoryService.paginated({
            page: 1,
            limit: 1,
            activatePaginated: true,
          });
          const totalItems = response.total || 0;
          updateRequiresPhysicalInventory(totalItems === 0);
        } catch (err) {
          // Ignorar errores en el fetch inicial, mantener el valor de localStorage
          console.error("Error checking physical inventory status:", err);
        } finally {
          // Siempre marcar como inicializado, incluso si hay error
          setInitializing(false);
        }
      };
      checkInventoryStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to update filters
  const updateFilters = (newFilters: Partial<PhysicalInventoryFilters>) => {
    setCurrentFilters((prev) => ({
      ...prev,
      ...newFilters,
      // If non-pagination filters change, reset to page 1
      page:
        newFilters.search !== undefined ||
        newFilters.category !== undefined ||
        newFilters.type !== undefined ||
        newFilters.id_bottle !== undefined ||
        newFilters.id_user !== undefined ||
        newFilters.date_from !== undefined ||
        newFilters.date_to !== undefined ||
        newFilters.sortBy !== undefined
          ? 1
          : newFilters.page || prev.page,
    }));
  };

  // Function to clear messages
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  /**
   * Create a new physical inventory record
   */
  const createPhysicalInventory = async (
    data: CreatePhysicalInventoryDto
  ): Promise<PhysicalInventory | undefined> => {
    setLoading(true);
    clearMessages();
    try {
      const created = await physicalInventoryService.create(data);
      setPhysicalInventories((prev) => [created, ...prev]);
      setSuccessMessage("Physical inventory created successfully");
      return created;
    } catch (err: any) {
      setError(err.response?.data?.message || "Error creating physical inventory");
      console.error("Error creating physical inventory:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update an existing physical inventory record
   */
  const updatePhysicalInventory = async (
    id: number,
    data: UpdatePhysicalInventoryDto
  ): Promise<PhysicalInventory | undefined> => {
    setLoading(true);
    clearMessages();
    try {
      const updated = await physicalInventoryService.update(id, data);
      setPhysicalInventories((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      setSuccessMessage("Physical inventory updated successfully");
      return updated;
    } catch (err: any) {
      setError(err.response?.data?.message || "Error updating physical inventory");
      console.error("Error updating physical inventory:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch a single physical inventory record by ID
   */
  const fetchPhysicalInventoryById = async (
    id: number
  ): Promise<PhysicalInventory | undefined> => {
    setLoading(true);
    clearMessages();
    try {
      const inventory = await physicalInventoryService.getById(id);
      return inventory;
    } catch (err: any) {
      setError(err.response?.data?.message || "Error fetching physical inventory");
      console.error("Error fetching physical inventory:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch paginated physical inventories with filters
   */
  const fetchPaginatedPhysicalInventories = async (
    filters?: PhysicalInventoryFilters
  ): Promise<{ items: PhysicalInventory[]; pagination: any }> => {
    const requestId = ++lastRequestIdRef.current;
    setLoading(true);
    clearMessages();

    try {
      const filtersToUse = filters || currentFilters;

      const response = await physicalInventoryService.paginated({
        ...filtersToUse,
        activatePaginated: true,
      });

      // Only update if this is the most recent request
      if (requestId === lastRequestIdRef.current) {
        setPhysicalInventories(response.data || []);

        const totalItems = response.total || 0;
        const limit = response.limit || filtersToUse.limit || 10;
        const currentPage = response.page || filtersToUse.page || 1;
        const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

        // Set totals from response
        setTotalQuantity(response.totalQuantity || 0);
        setTotalCost(response.totalCost || 0);

        // When totalItems is 0, disable all navigation and block app access
        const newPagination: PaginationState = {
          totalItems,
          itemsPerPage: limit,
          currentPage: totalItems === 0 ? 1 : currentPage,
          totalPages,
          hasNextPage: totalItems === 0 ? false : currentPage < totalPages,
          hasPreviousPage: totalItems === 0 ? false : currentPage > 1,
          totalBottles: 0,
          available: 0,
          checkout: 0,
          others: 0,
        };

        setPagination(newPagination);

        // If no items, activate middleware block and save to localStorage
        updateRequiresPhysicalInventory(totalItems === 0);

        // If no items, reset to page 1 and update filters
        if (totalItems === 0 && currentPage !== 1) {
          setCurrentFilters((prev) => ({ ...prev, page: 1 }));
        }

        return {
          items: response.data || [],
          pagination: newPagination,
        };
      }

      return { items: [], pagination: pagination };
    } catch (err: any) {
      if (requestId === lastRequestIdRef.current) {
        setError(
          err.response?.data?.message || "Error fetching physical inventories"
        );
        console.error("Error fetching physical inventories:", err);
      }
      return { items: [], pagination: pagination };
    } finally {
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
    }
  };

  /**
   * Delete a physical inventory record
   */
  const deletePhysicalInventory = async (id: number): Promise<void> => {
    setLoading(true);
    clearMessages();
    try {
      await physicalInventoryService.remove(id);
      setPhysicalInventories((prev) => prev.filter((item) => item.id !== id));
      setSuccessMessage("Physical inventory deleted successfully");
    } catch (err: any) {
      setError(err.response?.data?.message || "Error deleting physical inventory");
      console.error("Error deleting physical inventory:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value: PhysicalInventoryContextType = {
    physicalInventories,
    pagination,
    totalQuantity,
    totalCost,
    loading,
    error,
    successMessage,
    currentFilters,
    requiresPhysicalInventory,
    initializing,
    createPhysicalInventory,
    updatePhysicalInventory,
    fetchPhysicalInventoryById,
    fetchPaginatedPhysicalInventories,
    deletePhysicalInventory,
    updateFilters,
    clearMessages,
  };

  return (
    <PhysicalInventoryContext.Provider value={value}>
      {children}
    </PhysicalInventoryContext.Provider>
  );
}

// Custom hook to use the context
export function usePhysicalInventories() {
  const context = useContext(PhysicalInventoryContext);
  if (!context) {
    throw new Error(
      "usePhysicalInventories must be used within a PhysicalInventoryProvider"
    );
  }
  return context;
}

// Custom hook to use the context (optional - returns null if not available)
export function usePhysicalInventoriesOptional() {
  const context = useContext(PhysicalInventoryContext);
  return context;
}
