import type { LabelInventory } from "@/core/models/labelInventory";
import { inventoryLabelService } from "@/services/inventoryLabelService";
import React, { createContext, useContext, useEffect } from "react";

interface InventoryLabelContextType {
  inventoryLabels: LabelInventory[];
  setInventoryLabels: React.Dispatch<React.SetStateAction<LabelInventory[]>>;
  fetchInventoryLabels: () => Promise<void>;
  fetchInventoryLabelById: (id: number) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  clearSelectedInventoryLabel: () => void;
}

const BottleLabelContext = createContext<InventoryLabelContextType | undefined>(
  undefined
);

export const useInventoryLabelContext = () => {
  const context = useContext(BottleLabelContext);
  if (context === undefined) {
    throw new Error(
      "useInventoryLabelContext debe ser usado dentro de un InventoryLabelProvider"
    );
  }
  return context;
};

interface InventoryLabelProviderProps {
  children: React.ReactNode;
}

export const InventoryLabelProvider: React.FC<InventoryLabelProviderProps> = ({
  children,
}) => {
  const [inventoryLabels, setInventoryLabels] = React.useState<LabelInventory[]>([]); // array vacío
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchInventoryLabels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await inventoryLabelService.getInventoryLabels();
      setInventoryLabels(data);
    } catch (error) {
      console.error("Error al obtener etiquetas de inventario:", error);
      setError(
        "No se pudieron cargar las etiquetas de inventario. Por favor, intenta de nuevo más tarde."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInventoryLabelById = async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await inventoryLabelService.getInventoryLabelById(id);
      setInventoryLabels([data]);
    } catch (error) {
      console.error(
        `Error al obtener etiqueta de inventario con ID ${id}:`,
        error
      );
      setError(
        `No se pudo cargar la etiqueta de inventario con ID ${id}. Por favor, intenta de nuevo más tarde.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const clearSelectedInventoryLabel = () => {
    setInventoryLabels([]); // ahora limpia a array vacío
  };

  useEffect(() => {
    fetchInventoryLabels();
  }, []);

  const contextValue: InventoryLabelContextType = {
    inventoryLabels,
    setInventoryLabels,
    fetchInventoryLabels,
    fetchInventoryLabelById,
    isLoading,
    error,
    clearError,
    clearSelectedInventoryLabel,
  };

  return (
    <BottleLabelContext.Provider value={contextValue}>
      {children}
    </BottleLabelContext.Provider>
  );
};
