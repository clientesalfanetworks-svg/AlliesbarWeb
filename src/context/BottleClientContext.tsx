import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { bottleClientService } from "@/services/bottleClientService";
import type {
  FilterClientBottle,
  // UpdateBottlePayload, // si ya existe en models, puedes importarlo
} from "@/core/models/bottle";
import type { PaginatedResponse, PaginationParams } from "@/services/paginationService";

interface BottleClientContextType {
  loading: boolean;
  error: string | null;
  // Actualizar la firma para aceptar options
  lookupUpc: (upc: string, options?: { suppressGlobalLoading?: boolean; suppressGlobalMessage?: boolean }) => Promise<any>;
  clearMessages: () => void;
  getPaginatedBottles: (
    filters?: FilterClientBottle & PaginationParams
  ) => Promise<PaginatedResponse<any>>;
  updateBottle: (id: number, payload: Record<string, any>) => Promise<any>;
  synchronizeBottles: () => Promise<any>;
  getSyncStatus: (jobId: string) => Promise<any>;
}

const BottleClientContext = createContext<BottleClientContextType | undefined>(undefined);

export function BottleClientProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clientService = bottleClientService;

  const clearMessages = () => setError(null);

  // Actualizar la implementación para usar options
  const lookupUpc = useCallback(async (
    upc: string,
    options?: { suppressGlobalLoading?: boolean; suppressGlobalMessage?: boolean }
  ) => {
    if (!options?.suppressGlobalLoading) setLoading(true);
    if (!options?.suppressGlobalMessage) clearMessages();
    try {
      const data = await clientService.getLookupUpc(upc);
      if (!options?.suppressGlobalMessage) setError(null);
      return data;
    } catch (err: any) {
      if (!options?.suppressGlobalMessage) {
        setError("No se encontró información para ese UPC");
      }
      throw err;
    } finally {
      if (!options?.suppressGlobalLoading) setLoading(false);
    }
  }, [clientService]);

  // paginado memoizado
  const getPaginatedBottles = useCallback(
    async (filters?: FilterClientBottle & PaginationParams): Promise<PaginatedResponse<any>> => {
      setLoading(true);
      clearMessages();
      try {
        const data = await clientService.getPaginatedBottles(filters);
        setError(null);
        return data;
      } catch (err: any) {
        setError("Error al obtener botellas paginadas");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [clientService]
  );

  // sincronizar botellas memoizado
  const synchronizeBottles = useCallback(async () => {
    setLoading(true);
    clearMessages();
    try {
      const resp = await clientService.synchronizeBottles();
      setError(null);
      return resp;
    } catch (err: any) {
      setError("Error al sincronizar las botellas");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clientService]);

  // NUEVO: consultar estado de sincronización por jobId
  const getSyncStatus = useCallback(async (jobId: string) => {
    // no activamos global loading aquí, solo reutilizamos clientService
    try {
      const resp = await clientService.getSyncStatus(jobId);
      return resp;
    } catch (err: any) {
      // no sobrescribimos mensajes globales, solo relanzamos
      throw err;
    }
  }, [clientService]);

  // actualizar botella memoizado
  const updateBottle = useCallback(
    async (id: number, payload: Record<string, any>) => {
      setLoading(true);
      clearMessages();
      try {
        const data = await clientService.updateBottle(id, payload);
        setError(null);
        return data;
      } catch (err: any) {
        setError("Error al actualizar la botella");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [clientService]
  );

  const value = useMemo(
    () => ({
      loading,
      error,
      lookupUpc,
      clearMessages,
      getPaginatedBottles,
      updateBottle,
      synchronizeBottles,
      getSyncStatus, // incluido en el provider
    }),
    [loading, error, lookupUpc, getPaginatedBottles, updateBottle, synchronizeBottles, getSyncStatus]
  );

  return <BottleClientContext.Provider value={value}>{children}</BottleClientContext.Provider>;
}

export function useBottleClient() {
  const context = useContext(BottleClientContext);
  if (!context) {
    throw new Error("useBottleClient must be used within a BottleClientProvider");
  }
  return context;
}