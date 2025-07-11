import React, { createContext, useContext, useEffect, useState } from "react";
import type { Bottle } from "@/core/models/bottle";
import { bottlesService } from "@/services/bottlesService";

interface BottlesContextType {
  bottles: Bottle[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  refreshData: () => Promise<void>;
  createBottle: (user: Omit<Bottle, "id">) => Promise<void>;
  synchronizeBottles: () => Promise<void>;
  clearMessages: () => void;
}

// Crear el contexto
export const BottlesContext = createContext<BottlesContextType | undefined>(undefined);

// Provider component
export function BottlesProvider({ children }: { children: React.ReactNode }) {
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
      const data = await bottlesService.getBottles();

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
      setBottles(prev => [...prev, newBottle]);
      setError(null);
    } catch (err) {
      setError("Error al crear la botella");
      console.error("Error creating bottle:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sincronizar botellas
  const synchronizeBottles = async () => {
    setLoading(true);
    clearMessages();
    try {
       await bottlesService.synchronizeBottles();
       await fetchBottles(); // Refrescar botellas después de sincronizar
      setError(null);
    } catch (err) {
      setError("Error al sincronizar las botellas");
      console.error("Error synchronizing bottles:", err);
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
    synchronizeBottles,
    clearMessages
  };

  return (
    <BottlesContext.Provider value={value}>
      {children}
    </BottlesContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useBottles() {
  const context = useContext(BottlesContext);
  if (!context) {
    throw new Error("useBottles must be used within a BottlesProvider");
  }
  return context;
}