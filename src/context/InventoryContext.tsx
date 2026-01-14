import React, { createContext, useContext, useState, useRef } from "react";
import type {
  createInventory,
  DashboardData,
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
  dashboardData: DashboardData | null;
  createInventory: (
    inventoryData: createInventory
  ) => Promise<Inventory | undefined>;
  fecthInventory: (idInventory: number) => Promise<Inventory>;
  refreshData: (idBottle: number) => Promise<void>;
  clearMessages: () => void;
  fetchInventoriesByBottle: (
    bottleId: number,
    latestOnly?: boolean,
    showSuccess?: boolean
  ) => Promise<any>;
  checkoutInventory: (inventoryId: number, stationId: number) => Promise<void>;
  checkinInventory: (
    inventoryId: number,
    data: checkinData
  ) => Promise<Inventory | undefined>;
  brokenInventory: (
    inventoryId: number,
    photoFile: File | null
  ) => Promise<void>;
  courtesyInventory: (inventoryId: number) => Promise<void>;
  fetchPaginatedInventories: (filters?: InventoryFilters) => Promise<{ items: any[]; pagination: any }>;
  currentFilters: InventoryFilters;
  updateFilters: (newFilters: Partial<InventoryFilters>) => void;
  getInventoryActions: (idInventory: number) => Promise<InventoryAction[]>;
  restoreInventory: (
    inventoryId: number,
    data: {
      reading_type?: "MANUAL" | "AUTOMATIC";
      levelDetected?: number;
    }
  ) => Promise<void>;
  abandonedInventory: (inventoryId: number) => Promise<void>;
  fetchDashboard: () => Promise<DashboardData | null>;
}

// Crear el contexto
export const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined
);

// Provider component
export function InventoriesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [inventoryActions, setInventoryActions] = useState<InventoryAction[]>(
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
    totalValue: 0,
    currentCost: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<InventoryFilters>({
    search: "",
    page: 1,
    limit: 10,
  });
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );

  // Ref para controlar la última petición y evitar condiciones de carrera (last-wins)
  const lastRequestIdRef = useRef(0);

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
      const createdInventory = await inventoryService.createInventory(
        inventoryData
      );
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

  const abandonedInventory = async (inventoryId: number) => {
    setLoading(true);
    clearMessages();
    try {
      await inventoryService.abandonedInventory(inventoryId);
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Bottle marked as deleted successfully");
      return;
    } catch (err) {
      setError("Error marking bottle as deleted");
      console.error("Error marking bottle as deleted:", err);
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
        data
      );
      setInventories((prev) =>
        prev.map((inv) => (inv.id === inventoryId ? updatedInventory : inv))
      );
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Inventory checked in successfully");
      return updatedInventory;
    } catch (err) {
      setError("Error checking in inventory");
      console.error("Error checking in inventory:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  const brokenInventory = async (
    inventoryId: number,
    photoFile: File | null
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
      const fetchedInventory = await inventoryService.fetchInventory(
        idInventory
      );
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
      const fetchActions = await inventoryService.fetchInventoryActions(
        idInventory
      );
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
      const updatedInventory = await inventoryService.checkoutInventory(
        inventoryId,
        stationId
      );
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

  const fetchInventoriesByBottle = async (
    bottleId: number,
    latestOnly?: boolean,
    showSuccess: boolean = true
  ) => {
    setLoading(true);
    clearMessages();
    try {
      const fetchedInventories =
        await inventoryService.fetchInventoriesByBottle(bottleId, latestOnly);
      // mantener compatibilidad: si payload tiene .data usarlo, si no usar lo que venga
      setInventories(fetchedInventories?.data ?? fetchedInventories ?? []);
      if (showSuccess) {
        setSuccessMessage("Inventories fetched successfully");
      }
      return fetchedInventories;
    } catch (err) {
      setError("Error fetching inventories");
      console.error("Error fetching inventories:", err);
    } finally {
      setLoading(false);
    }
  };

  const restoreInventory = async (
    inventoryId: number,
    data: {
      reading_type?: "MANUAL" | "AUTOMATIC";
      levelDetected?: number;
    }
  ) => {
    setLoading(true);
    clearMessages();
    try {
      await inventoryService.restoreInventory(inventoryId, data);
      fetchPaginatedInventories(currentFilters);
      setSuccessMessage("Inventory restored successfully");
    } catch (err) {
      setError("Error restoring inventory");
      console.error("Error restoring inventory:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  // Nueva función para obtener datos del dashboard
  const fetchDashboard = async (): Promise<DashboardData | null> => {
    setLoading(true);
    clearMessages();

    try {
      const data = await inventoryService.fetchInventoryDashboard();
      setDashboardData(data);
      return data;
    } catch (err) {
      setError("Error fetching dashboard data");
      console.error("Error fetching dashboard data:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Nueva función para obtener inventarios paginados (evita race conditions: solo la última respuesta aplica)
  const fetchPaginatedInventories = async (filters?: InventoryFilters) => {
    // marcar request id (incremental)
    const requestId = ++lastRequestIdRef.current;
    // limpia mensajes globales siempre que empiece una petición "oficial"
    clearMessages();

    const filtersToUse = filters || currentFilters;

    try {
      // Preparar los parámetros del filtro para la API
      const apiFilters: any = { ...filtersToUse };

      // Manejar el ordenamiento
      if (filtersToUse.sortBy) {
        delete apiFilters.sortBy;
      }
      // Filtrar parámetros vacíos/undefined/null antes de enviarlos
      const cleanedFilters = Object.fromEntries(
        Object.entries(apiFilters).filter(([, value]) => {
          return value !== "" && value !== undefined && value !== null;
        })
      );

      // indicar carga para la llamada actual
      setLoading(true);
      const response = await inventoryService.getInventories(cleanedFilters);

      // Si entre el envío y la respuesta hubo otra llamada, descartamos esta respuesta
      if (requestId !== lastRequestIdRef.current) {
        return { items: [], pagination: null };
      }

      // Aplicar resultado y filtros globales
      setInventories(response.items as Inventory[]);
      setPagination(response.pagination as PaginationState);
      if (filters) {
        setCurrentFilters(filters);
      }
      
      // Retornar los datos para uso inmediato
      return { items: response.items, pagination: response.pagination };
    } catch (err) {
      // Solo setear error si esta es la última respuesta
      if (requestId === lastRequestIdRef.current) {
        setError("Error fetching paginated inventories");
        console.error("Error fetching paginated inventories:", err);
      }
      return { items: [], pagination: null };
    } finally {
      // Solo la última llamada controla el estado loading
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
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
    dashboardData,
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
    restoreInventory,
    abandonedInventory,
    fetchDashboard,
  };

  return (
    <InventoryContext.Provider value={value as unknown as InventoryContextType}>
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
