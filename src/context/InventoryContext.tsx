import React, { createContext, useContext, useEffect, useState } from "react";
import type { Inventory } from "@/core/models/inventory";
import { inventoryService } from "@/services/inventory";

interface InventoryContextType {
  inventories: Inventory[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  refreshData: (idBottle: number) => Promise<void>;
  clearMessages: () => void;
  fetchInventoriesByBottle: (bottleId: number) => Promise<void>;
}

// Crear el contexto
export const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

// Provider component
export function InventoriesProvider({ children }: { children: React.ReactNode }) {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Función para limpiar mensajes
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  const fetchInventoriesByBottle = async (bottleId: number) => {
    setLoading(true);
    clearMessages();
    try {
      const fetchedInventories = await inventoryService.fetchInventoriesByBottle(bottleId);
        setInventories(fetchedInventories.data);
        setSuccessMessage("Inventories fetched successfully");
    } catch (err) {
      setError("Error fetching inventories");
      console.error("Error fetching inventories:", err);
    } finally {
      setLoading(false);
    }
    };



  // Refrescar datos
  const refreshData = async (idBottle: number) => {
    await fetchInventoriesByBottle(idBottle);
  };

// //   Efecto para cargar los usuarios al montar el componente
//   useEffect(() => {
//     refreshData(0); // Pass a default bottleId or appropriate initial value
//   }, []);

  const value = {
    inventories,
    loading,
    error,
    successMessage,
    refreshData,
    clearMessages,
    fetchInventoriesByBottle,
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