import React, { createContext, useContext, useState } from "react";
import type { createInventory, Inventory } from "@/core/models/inventory";
import { inventoryService } from "@/services/inventory";
import type { FilterInventoryDto } from "@/core/models/inventory"; 

export interface PaginationState {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface InventoryFilters extends FilterInventoryDto {
  sortBy?: string;
  page?: number;
  limit?: number;
}

interface InventoryContextType {
  inventories: Inventory[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createInventory: (inventoryData: createInventory) => Promise<Inventory | undefined>;
  refreshData: (idBottle: number) => Promise<void>;
  clearMessages: () => void;
  fetchInventoriesByBottle: (bottleId: number) => Promise<void>;
  fetchPaginatedInventories: (filters?: InventoryFilters) => Promise<void>;
  currentFilters: InventoryFilters;
  updateFilters: (newFilters: Partial<InventoryFilters>) => void;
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
  const [pagination, setPagination] = useState<PaginationState>({
    totalItems: 0,
    itemsPerPage: 10,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<InventoryFilters>({
    search: '',
    sortBy: 'updatedAt-desc',
    page: 1,
    limit: 10
  });

  // Función para actualizar filtros
  const updateFilters = (newFilters: Partial<InventoryFilters>) => {
    setCurrentFilters(prev => ({
      ...prev,
      ...newFilters,
      // Si cambian los filtros que no son de paginación, resetear a la página 1
      page: (newFilters.search !== undefined || 
             newFilters.status !== undefined || 
             newFilters.id_bottle !== undefined || 
             newFilters.id_station !== undefined || 
             newFilters.discharge_date !== undefined ||
             newFilters.sortBy !== undefined) ? 1 : newFilters.page || prev.page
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
      const createdInventory = await inventoryService.createInventory(inventoryData);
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

  // Nueva función para obtener inventarios paginados
  const fetchPaginatedInventories = async (filters?: InventoryFilters) => {
    setLoading(true);
    clearMessages();
    
    const filtersToUse = filters || currentFilters;
    
    try {
      // Preparar los parámetros del filtro para la API
      const apiFilters: any = { ...filtersToUse };
      
      // Manejar el ordenamiento
      if (filtersToUse.sortBy) {
        const [field, direction] = filtersToUse.sortBy.split('-');
        apiFilters.orderBy = field;
        apiFilters.orderDirection = direction;
        delete apiFilters.sortBy;
      }
      
      const response = await inventoryService.getInventories(apiFilters);
      
      setInventories(response.items as Inventory[]);
      setPagination(response.pagination);
      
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
    pagination,
    loading,
    error,
    successMessage,
    createInventory,
    refreshData,
    clearMessages,
    fetchInventoriesByBottle,
    fetchPaginatedInventories,
    currentFilters,
    updateFilters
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