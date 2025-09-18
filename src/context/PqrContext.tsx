import React, { createContext, useContext, useState } from "react";
import PqrService from "@/services/pqrService";
import type {
  PaginatedPqrQuery,
  pqrCreate,
  pqrUpdate,
} from "@/core/models/pqr";
import type {
  PaginatedResponse,
  PaginationParams,
} from "@/services/paginationService";

interface PqrContextType {
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  pqrs: any[];
  currentPqr: any | null;
  fetchPqrs: () => Promise<void>;
  fetchPaginatedPqrs: (
    filters?: PaginatedPqrQuery & PaginationParams
  ) => Promise<PaginatedResponse<any>>;
  getPqrById: (id: number) => Promise<any>;
  createPqr: (data: pqrCreate) => Promise<any>;
  updatePqr: (id: number, data: pqrUpdate) => Promise<any>;
  deletePqr: (id: number) => Promise<void>;
  clearMessages: () => void;
}

const PqrContext = createContext<PqrContextType | undefined>(undefined);

export function PqrProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pqrs, setPqrs] = useState<any[]>([]);
  const [currentPqr, setCurrentPqr] = useState<any | null>(null);

  const service = new PqrService();

  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  const fetchPqrs = async () => {
    setLoading(true);
    clearMessages();
    try {
      const data = await service.getPqrData();
      setPqrs(data);
    } catch (err: any) {
      setError("Error fetching Registratition request data");
    } finally {
      setLoading(false);
    }
  };

  const fetchPaginatedPqrs = async (
    filters?: PaginatedPqrQuery & PaginationParams
  ) => {
    setLoading(true);
    clearMessages();
    try {
      const data = await service.getPaginatedPqrs<any>(filters);
      setPqrs(data.items);
      return data;
    } catch (err: any) {
      setError("Error fetching paginated Registratition request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getPqrById = async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      const data = await service.getPqrById(id);
      setCurrentPqr(data);
      return data;
    } catch (err: any) {
      setError("Error fetching Registratition request by ID");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createPqr = async (data: pqrCreate) => {
    setLoading(true);
    clearMessages();
    try {
      const result = await service.createPqr(data);
      setSuccessMessage("Registratition request creado correctamente");
      return result;
    } catch (err: any) {
      setError("Error creando Registratition request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePqr = async (id: number, data: pqrUpdate) => {
    setLoading(true);
    clearMessages();
    try {
      const result = await service.updatePqr(id, data);
      setSuccessMessage("Registratition request actualizado correctamente");
      await fetchPqrs();
      return result;
    } catch (err: any) {
      setError("Error actualizando Registratition request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deletePqr = async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      await service.deletePqr(id);
      setSuccessMessage("Registratition request eliminado correctamente");
      await fetchPqrs();
    } catch (err: any) {
      setError("Error eliminando Registratition request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <PqrContext.Provider
      value={{
        loading,
        error,
        successMessage,
        pqrs,
        currentPqr,
        fetchPqrs,
        fetchPaginatedPqrs,
        getPqrById,
        createPqr,
        updatePqr,
        deletePqr,
        clearMessages,
      }}
    >
      {children}
    </PqrContext.Provider>
  );
}

export function usePqr() {
  const context = useContext(PqrContext);
  if (!context) {
    throw new Error("usePqr must be used within a PqrProvider");
  }
  return context;
}
