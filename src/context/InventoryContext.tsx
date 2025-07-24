import React, { createContext, useContext, useState } from "react";
import type { createInventory, Inventory } from "@/core/models/inventory";
import { inventoryService } from "@/services/inventory";

interface InventoryContextType {
  inventories: Inventory[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createInventory: (inventoryData: createInventory) => Promise<Inventory | undefined>;
  fecthInventory: (idInventory: number) => Promise<Inventory>;
  refreshData: (idBottle: number) => Promise<void>;
  clearMessages: () => void;
  fetchInventoriesByBottle: (bottleId: number) => Promise<void>;
  checkoutInventory: (inventoryId: number) => Promise<void>;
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
  }

  const fecthInventory = async (idInventory: number) => {
    setLoading(true);
    clearMessages();
    try {
      const fetchedInventory = await inventoryService.fetchInventory(idInventory);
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

  const checkoutInventory = async (inventoryId: number) => {
    setLoading(true);
    clearMessages();
    try {
      const updatedInventory = await inventoryService.checkoutInventory(inventoryId);
      setInventories((prev) =>
        prev.map((inv) => (inv.id === inventoryId ? updatedInventory : inv))
      );
      setSuccessMessage("Inventory checked out successfully");
      return updatedInventory;
    } catch (err) {
      setError("Error checking out inventory");
      console.error("Error checking out inventory:", err);
    } finally {
      setLoading(false);
    }
  }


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

  // Refrescar datos
  const refreshData = async (idBottle: number) => {
    await fetchInventoriesByBottle(idBottle);
  };



  const value = {
    inventories,
    loading,
    error,
    successMessage,
    createInventory,
    refreshData,
    clearMessages,
    fetchInventoriesByBottle,
    fecthInventory,
    checkoutInventory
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
