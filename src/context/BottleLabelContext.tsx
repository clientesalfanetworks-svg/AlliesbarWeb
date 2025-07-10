import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { bottlesService } from '@/services/bottleLabelService';
import type { BottleLabel } from '@/core/models/labelBottle'; 

// Definir la interfaz para el contexto
interface BottleLabelContextType {
  bottleLabels: BottleLabel[];
  selectedBottleLabel: BottleLabel | null;
  fetchBottleLabels: () => Promise<void>;
  fetchBottleLabelById: (id: number) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  clearSelectedBottle: () => void;
}

// Crear el contexto
const BottleLabelContext = createContext<BottleLabelContextType | undefined>(undefined);

// Hook personalizado para usar este contexto
export const useBottleLabelContext = () => {
  const context = useContext(BottleLabelContext);
  if (context === undefined) {
    throw new Error('useBottleLabelContext debe ser usado dentro de un BottleLabelProvider');
  }
  return context;
};

// Props para el proveedor
interface BottleLabelProviderProps {
  children: ReactNode;
}

// Componente proveedor
export const BottleLabelProvider: React.FC<BottleLabelProviderProps> = ({ children }) => {
  const [bottleLabels, setBottleLabels] = useState<BottleLabel[]>([]);
  const [selectedBottleLabel, setSelectedBottleLabel] = useState<BottleLabel | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Función para obtener todas las etiquetas de botellas
  const fetchBottleLabels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bottlesService.getBottles();
      setBottleLabels(data);
    } catch (err) {
      console.error('Error al obtener etiquetas de botellas:', err);
      setError('No se pudieron cargar las etiquetas de botellas. Por favor, intenta de nuevo más tarde.');
    } finally {
      setIsLoading(false);
    }
  };

  // Función para obtener una etiqueta de botella por ID
  const fetchBottleLabelById = async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bottlesService.getBottleById(id);
      setSelectedBottleLabel(data);
    } catch (err) {
      console.error(`Error al obtener etiqueta de botella con ID ${id}:`, err);
      setError(`No se pudo cargar la etiqueta de botella #${id}. Por favor, intenta de nuevo más tarde.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para limpiar errores
  const clearError = () => setError(null);
  
  // Función para limpiar la botella seleccionada
  const clearSelectedBottle = () => setSelectedBottleLabel(null);

  // Cargar datos inicialmente (opcional)
  useEffect(() => {
    fetchBottleLabels();
  }, []);

  // Valor del contexto
  const value: BottleLabelContextType = {
    bottleLabels,
    selectedBottleLabel,
    fetchBottleLabels,
    fetchBottleLabelById,
    isLoading,
    error,
    clearError,
    clearSelectedBottle
  };

  return (
    <BottleLabelContext.Provider value={value}>
      {children}
    </BottleLabelContext.Provider>
  );
};