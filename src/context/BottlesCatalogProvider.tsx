import React, { createContext, useContext, useEffect, useState } from "react";
import type { Bottle } from "@/core/models/bottle";
import { bottlesService } from "@/services/bottlesService";

interface BottlesCatalogContextType {
  bottles: Bottle[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  refreshData: () => Promise<void>;
  createBottle: (user: Omit<Bottle, "id">) => Promise<Bottle>;
  clearMessages: () => void;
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
  const fetchBottles = async () => {
    setLoading(true);
    clearMessages();
    try {
      const data = await bottlesService.getCatalogBottles();

      const bottlesApi = data.data || [];
      bottlesApi.forEach((bottle: Bottle) => {
        // Convertir las fechas de string a Date si es necesario
        if (bottle.photo) {
          bottle.photo = import.meta.env.VITE_API_URL + bottle.photo;
        }
      });
    
      setBottles(bottlesApi);
      setError(null);
    } catch (err) {
      setError("Error al cargar las botellas");
      console.error("Error fetching bottles:", err);
    } finally {
      setLoading(false);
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
  const refreshData = async () => {
    await fetchBottles();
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
    clearMessages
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