import React, { createContext, useContext, useEffect, useState } from "react";
import type { Bottle } from "@/core/models/bottle";
import { bottlesService } from "@/services/bottlesService";

interface BottlesCatalogContextType {
  bottles: Bottle[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  refreshData: (options?: { suppressLoading?: boolean }) => Promise<void>;
  createBottle: (user: Omit<Bottle, "id">) => Promise<Bottle>;
  clearMessages: () => void;
  importFromCsv: (file: File, options?: { suppressGlobalMessage?: boolean; suppressGlobalLoading?: boolean }) => Promise<{
    success: boolean;
    totalProcessed?: number;
    successCount?: number;
    errorCount?: number;
    errors?: Array<{ row: number; error: string }>;
    message?: string;
  }>;
}

// Crear el contexto
export const BottlesCatalogContext = createContext<BottlesCatalogContextType | undefined>(undefined);

// Provider component
export function BottlesCatalogProvider({ children }: { children: React.ReactNode }) {
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Función para limpiar mensajes
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  // Cargar bottles
  const fetchBottles = async (options?: { suppressLoading?: boolean }) => {
    if (!options?.suppressLoading) setLoading(true);
    try {
      const data = await bottlesService.getCatalogBottles();

      // Normalizar distintas posibles formas de payload a un array de botellas
      let items: any[] = [];

      if (Array.isArray(data)) {
        items = data;
      } else if (data?.bottles && Array.isArray(data.bottles)) {
        items = data.bottles;
      } else if (data?.importedBottles && Array.isArray(data.importedBottles)) {
        items = data.importedBottles;
      } else if (data?.data && Array.isArray(data.data)) {
        items = data.data;
      } else {
        // Si el backend devolvió un objeto con conteo + array en otra propiedad, intenta encontrar el array
        const possibleArray = Object.values(data).find((v) => Array.isArray(v));
        if (Array.isArray(possibleArray)) items = possibleArray as any[];
      }

      if (!Array.isArray(items)) items = [];

      setBottles(items);
    } catch (err: any) {
      console.error("Error fetching bottles:", err);
      setError(err?.message || "Error fetching bottles");
    } finally {
      if (!options?.suppressLoading) setLoading(false);
    }
  };

  // Importar botellas desde CSV
  const importFromCsv = async (
    file: File,
    options?: { suppressGlobalMessage?: boolean; suppressGlobalLoading?: boolean }
  ) => {
    if (!options?.suppressGlobalLoading) setLoading(true);
    if (!options?.suppressGlobalMessage) clearMessages();
    try {
      const result = await bottlesService.importBottlesFromCsv(file);

      if (result.success) {
        if (!options?.suppressGlobalMessage) {
          setSuccessMessage(result.message || "Importación completada");
        }
        // Refrescar listado para mostrar nuevas botellas.
        // Si se suprimió el loading global, evitar activar loading durante el fetch
        await fetchBottles({ suppressLoading: !!options?.suppressGlobalLoading });
      } else {
        if (!options?.suppressGlobalMessage) {
          setError(result.message || "Error al importar CSV");
        }
      }

      return result;
    } catch (err: any) {
      console.error("Error importing CSV in context:", err);
      if (!options?.suppressGlobalMessage) {
        setError(err?.message || "Error al importar CSV");
      }
      return {
        success: false,
        message: err?.message || "Error al importar CSV",
        errors: [],
      };
    } finally {
      if (!options?.suppressGlobalLoading) setLoading(false);
    }
  };

  // Crear botella
  const createBottle = async (bottleData: Omit<Bottle, "id">) => {
    setLoading(true);
    clearMessages();
    try {
      const newBottle = await bottlesService.createBottle(bottleData);
      // setBottles(prev => [...prev, newBottle]);
      fetchBottles(); // Refrescar la lista después de crear
      setError(null);
       return newBottle;
    } catch (err) {
      setError("Error al crear la botella");
      console.error("Error creating bottle:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Refrescar datos
  const refreshData = async (options?: { suppressLoading?: boolean }) => {
    await fetchBottles(options);
  };

  // Efecto para cargar los usuarios al montar el componente
  useEffect(() => {
    fetchBottles();
  }, []);

  const value = {
    bottles,
    loading,
    error,
    successMessage,
    refreshData,
    createBottle,
    clearMessages,
    importFromCsv,
  };

  return (
    <BottlesCatalogContext.Provider value={value}>
      {children}
    </BottlesCatalogContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useBottlesCatalog() {
  const context = useContext(BottlesCatalogContext);
  if (!context) {
    throw new Error("useBottlesCatalog must be used within a BottlesCatalogProvider");
  }
  return context;
}