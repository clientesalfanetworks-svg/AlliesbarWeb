import React, { createContext, useContext, useState } from "react";
import type {
  createInventory,
  Inventory,
  InventoryAction,
} from "@/core/models/inventory";
import { inventoryService } from "@/services/inventory";
import type { FilterInventoryDto } from "@/core/models/inventory";
import type { PaginationState } from "@/lib/utils/pagination.types";


export interface InventoryFilters extends FilterInventoryDto {
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface checkinData {
  reading_type: "MANUAL" | "AUTOMATIC";
  levelDetected: number;
}

interface InventoryContextType {
  inventories: Inventory[];
  actions: InventoryAction[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createInventory: (
    inventoryData: createInventory,
  ) => Promise<Inventory | undefined>;
  fecthInventory: (idInventory: number) => Promise<Inventory>;
  refreshData: (idBottle: number) => Promise<void>;
  clearMessages: () => void;
  fetchInventoriesByBottle: (bottleId: number) => Promise<void>;
  checkoutInventory: (inventoryId: number, stationId: number) => Promise<void>;
  checkinInventory: (
    inventoryId: number,
    data: checkinData,
  ) => Promise<Inventory | undefined>;
  brokenInventory: (
    inventoryId: number,
    photoFile: File | null,
  ) => Promise<void>;
  courtesyInventory: (inventoryId: number) => Promise<void>;
  fetchPaginatedInventories: (filters?: InventoryFilters) => Promise<void>;
  currentFilters: InventoryFilters;
  updateFilters: (newFilters: Partial<InventoryFilters>) => void;
  getInventoryActions: (idInventory: number) => Promise<InventoryAction[]>;
  restoreInventory: (inventoryId: number, data: {
      reading_type?: "MANUAL" | "AUTOMATIC";
      levelDetected?: number;
  }) => Promise<Inventory | undefined>;
}

// Crear el contexto
export const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined,
);

// Provider component
export function InventoriesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [inventoryActions, setInventoryActions] = useState<InventoryAction[]>(
    [],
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
    others: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<InventoryFilters>({
    search: "",
    sortBy: "updatedAt-desc",
    page: 1,
    limit: 10,
  });

  // Función para actualizar filtros
  const updateFilters = (newFilters: Partial<InventoryFilters>) => {
    setCurrentFilters((prev) => ({
      ...prev,
      ...newFilters,
      // Si cambian los filtros que no son de paginación, resetear a la página 1
      page:
        newFilters.search !== undefined ||
          newFilters.status !== undefined ||
          newFilters.id_bottle !== undefined ||
          newFilters.id_station !== undefined ||
          newFilters.discharge_date !== undefined ||
          newFilters.sortBy !== undefined
          ? 1
          : newFilters.page || prev.page,
    }));
  };

  // Función para limpiar mensajes
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  const createInventory = async (inventoryData: createInventory) => {
    setLoading(true);
    clearMessages();
    try {
      const createdInventory =
        await inventoryService.createInventory(inventoryData);
      setInventories((prev) => [...prev, createdInventory]);
      setSuccessMessage("Inventory created successfully");
      return createdInventory;
    } catch (err) {
      setError("Error creating inventory");
      console.error("Error creating inventory:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  const courtesyInventory = async (inventoryId: number) => {
    setLoading(true);
    clearMessages();
    try {
      await inventoryService.courtesyInventory(inventoryId);
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Bottle marked as courtesy successfully");
      return;
    } catch (err) {
      setError("Error marking bottle as courtesy");
      console.error("Error marking bottle as courtesy:", err);
    } finally {
      setLoading(false);
    }
  };

  const checkinInventory = async (inventoryId: number, data: checkinData) => {
    setLoading(true);
    clearMessages();
    try {
      const updatedInventory = await inventoryService.checkinInventory(
        inventoryId,
        data,
      );
      setInventories((prev) =>
        prev.map((inv) => (inv.id === inventoryId ? updatedInventory : inv)),
      );
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Inventory checked in successfully");
      return updatedInventory;
    } catch (err) {
      setError("Error checking in inventory");
      console.error("Error checking in inventory:", err);
    } finally {
      setLoading(false);
    }
  };

  const brokenInventory = async (
    inventoryId: number,
    photoFile: File | null,
  ) => {
    setLoading(true);
    clearMessages();
    try {
      await inventoryService.brokenInventory(inventoryId, photoFile);
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Bottle marked as broken successfully");
      return;
    } catch (err) {
      setError("Error marking bottle as broken");
      console.error("Error marking bottle as broken:", err);
    } finally {
      setLoading(false);
    }
  };

  const fecthInventory = async (idInventory: number) => {
    setLoading(true);
    clearMessages();
    try {
      const fetchedInventory =
        await inventoryService.fetchInventory(idInventory);
      setInventories((prev) => [...prev, fetchedInventory]);
      setSuccessMessage("Inventory fetched successfully");
      return fetchedInventory;
    } catch (err) {
      setError("Error fetching inventory");
      console.error("Error fetching inventory:", err);
      throw err; // Re-throw the error for further handling if needed
    } finally {
      setLoading(false);
    }
  };

  const getInventoryActions = async (idInventory: number) => {
    // setLoading(true);
    clearMessages();
    try {
      const fetchActions =
        await inventoryService.fetchInventoryActions(idInventory);
      setInventoryActions(() => [fetchActions]);
      return fetchActions;
    } catch (err) {
      setError("Error fetching actions of inventory");
      console.error("Error fetching actions of inventory:", err);
      throw err; // Re-throw the error for further handling if needed
    } finally {
      setLoading(false);
    }
  };

  const checkoutInventory = async (inventoryId: number, stationId: number) => {
    setLoading(true);
    clearMessages();
    try {
      const updatedInventory =
        await inventoryService.checkoutInventory(inventoryId, stationId);
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Inventory checked out successfully");
      return updatedInventory;
    } catch (err) {
      setError("Error checking out inventory");
      console.error("Error checking out inventory:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventoriesByBottle = async (bottleId: number) => {
    setLoading(true);
    clearMessages();
    try {
      const fetchedInventories =
        await inventoryService.fetchInventoriesByBottle(bottleId);
      setInventories(fetchedInventories.data);
      setSuccessMessage("Inventories fetched successfully");
    } catch (err) {
      setError("Error fetching inventories");
      console.error("Error fetching inventories:", err);
    } finally {
      setLoading(false);
    }
  };

  const restoreInventory = async (inventoryId: number, data: any) => {
    setLoading(true);
    clearMessages();
    try {
      const updatedInventory =
        await inventoryService.restoreInventory(inventoryId, data);
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Inventory restored successfully");
      return updatedInventory;
    } catch (err) {
      setError("Error restoring inventory");
      console.error("Error restoring inventory:", err);
    } finally {
      setLoading(false);
    }
  }

  const fetchPaginatedInventories = async (filters?: InventoryFilters) => {
    setLoading(true);
    clearMessages();

    const filtersToUse = filters || currentFilters;

    try {
      // Preparar los parámetros del filtro para la API
      const apiFilters: any = { ...filtersToUse };

      // Manejar el ordenamiento
      if (filtersToUse.sortBy) {
        const [field, direction] = filtersToUse.sortBy.split("-");
        apiFilters.orderBy = field;
        apiFilters.orderDirection = direction;
        delete apiFilters.sortBy;
      }
      // Filtrar parámetros vacíos/undefined/null antes de enviarlos
      const cleanedFilters = Object.fromEntries(
        Object.entries(apiFilters).filter(([, value]) => {
          // Mantener valores que no sean vacíos, undefined o null
          return value !== "" && value !== undefined && value !== null;
        }),
      );


      const response = await inventoryService.getInventories(cleanedFilters);

      setInventories(response.items as Inventory[]);
      setPagination(response.pagination as PaginationState);

      // Actualizar filtros si se proporcionaron nuevos
      if (filters) {
        setCurrentFilters(filters);
      }
    } catch (err) {
      setError("Error fetching paginated inventories");
      console.error("Error fetching paginated inventories:", err);
    } finally {
      setLoading(false);
    }
  };

  // Refrescar datos
  const refreshData = async (idBottle: number) => {
    await fetchInventoriesByBottle(idBottle);
  };


  const value = {
    inventories,
    actions: inventoryActions,
    pagination,
    loading,
    error,
    successMessage,
    createInventory,
    refreshData,
    clearMessages,
    fetchInventoriesByBottle,
    fecthInventory,
    checkoutInventory,
    checkinInventory,
    brokenInventory,
    courtesyInventory,
    fetchPaginatedInventories,
    currentFilters,
    updateFilters,
    getInventoryActions,
    inventoryActions,
    restoreInventory
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useInventories() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error("useInventories must be used within a InventoriesProvider");
  }
  return context;
}
