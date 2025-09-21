import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useMemo,
} from "react";
import type { CreateClientDTO, UpdateClient } from "@/core/models/client";
import { clientService } from "@/services/clientService";
import type { PaginationParams } from "@/services/paginationService";
import type { FilterClientBottle } from "@/core/models/bottle";

export interface ClientFilters extends FilterClientBottle, PaginationParams {
  sortBy?: string;
  page?: number;
  limit?: number;
}

interface ClientContextType {
  clients: any[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  pagination: any;
  currentFilters: ClientFilters;
  updateFilters: (newFilters: Partial<ClientFilters>) => void;
  fetchClients: () => Promise<void>;
  fetchPaginatedClients: (filters?: ClientFilters) => Promise<void>;
  fetchClientById: (id: string) => Promise<any>;
  createClient: (data: CreateClientDTO) => Promise<any>;
  updateClient: (id: number, data: UpdateClient | FormData) => Promise<any>;
  clearMessages: () => void;
}

// Crear el contexto
export const ClientContext = createContext<ClientContextType | undefined>(
  undefined
);

// Provider component
export function ClientProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>({
    totalItems: 0,
    itemsPerPage: 10,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<ClientFilters>({
    search: "",
    sortBy: "updatedAt-desc",
    page: 1,
    limit: 10,
  });

  const lastRequestIdRef = useRef(0);

  // Actualizar filtros
  const updateFilters = (newFilters: Partial<ClientFilters>) => {
    setCurrentFilters((prev) => ({
      ...prev,
      ...newFilters,
      page:
        newFilters.search !== undefined || newFilters.sortBy !== undefined
          ? 1
          : newFilters.page || prev.page,
    }));
  };

  // Limpiar mensajes
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  // Obtener todos los clientes (sin paginación)
  const fetchClients = async () => {
    setLoading(true);
    clearMessages();
    try {
      const data = await clientService.getClient();
      setClients(Array.isArray(data) ? data : [data]);
    } catch (err: any) {
      setError("Error al obtener clientes");
      console.error("Error fetching clients:", err);
    } finally {
      setLoading(false);
    }
  };

  // Obtener clientes paginados y filtrados
  const fetchPaginatedClients = async (filters?: ClientFilters) => {
    const requestId = ++lastRequestIdRef.current;
    clearMessages();

    const filtersToUse = filters || currentFilters;

    try {
      const apiFilters: any = { ...filtersToUse };
      if (filtersToUse.sortBy) {
        const [field, direction] = filtersToUse.sortBy.split("-");
        apiFilters.orderBy = field;
        apiFilters.orderDirection = direction;
        delete apiFilters.sortBy;
      }
      const cleanedFilters = Object.fromEntries(
        Object.entries(apiFilters).filter(
          ([, value]) => value !== "" && value !== undefined && value !== null
        )
      );

      setLoading(true);
      const response = await clientService.getPaginatedClients(cleanedFilters);

      if (requestId !== lastRequestIdRef.current) return;

      setClients(response.items || []);
      setPagination(response.pagination || {});
      if (filters) setCurrentFilters(filters);
      return response;
    } catch (err) {
      if (requestId === lastRequestIdRef.current) {
        setError("Error al obtener clientes paginados");
        console.error("Error fetching paginated clients:", err);
      }
    } finally {
      if (requestId === lastRequestIdRef.current) setLoading(false);
    }
  };

  const fetchClientById = async (id: string) => {
    setLoading(true);
    clearMessages();
    try {
      const client = await clientService.getClientById(id);
      setSuccessMessage("Cliente obtenido correctamente");
      return client;
    } catch (err: any) {
      setError("Error al obtener cliente por ID");
      console.error("Error fetching client by ID:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createClient = async (data: CreateClientDTO) => {
    setLoading(true);
    clearMessages();
    try {
      const newClient = await clientService.createClient(data);
      setSuccessMessage("Cliente creado correctamente");
      await fetchPaginatedClients(currentFilters);
      return newClient;
    } catch (err: any) {
      setError("Error al crear cliente");
      console.error("Error creating client:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateClient = async (id: number, data: UpdateClient | FormData) => {
    setLoading(true);
    clearMessages();
    try {
      let payload = data;
      // Solo convierte a FormData si no es ya un FormData
      if (!(data instanceof FormData)) {
        payload = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            (payload as FormData).append(key, value as any);
          }
        });
      }
      const updatedClient = await clientService.updateClient(id, payload as FormData);
      setSuccessMessage("Cliente actualizado correctamente");
      await fetchPaginatedClients(currentFilters);
      return updatedClient;
    } catch (err: any) {
      setError("Error al actualizar cliente");
      console.error("Error updating client:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      clients,
      loading,
      error,
      successMessage,
      pagination,
      currentFilters,
      updateFilters,
      fetchClients,
      fetchPaginatedClients,
      fetchClientById,
      createClient,
      updateClient,
      clearMessages,
    }),
    [
      clients,
      loading,
      error,
      successMessage,
      pagination,
      currentFilters,
      updateFilters,
      fetchClients,
      fetchPaginatedClients,
      fetchClientById,
      createClient,
      updateClient,
      clearMessages,
    ]
  );

  return (
    <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useClients() {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error("useClients must be used within a ClientProvider");
  }
  return context;
}
