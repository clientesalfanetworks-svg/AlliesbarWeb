import React, { createContext, useContext, useState, useRef, useCallback } from "react";
import type {
  Event,
  CreateEvent,
  UpdateEvent,
  FilterEvent,
} from "@/core/models/event";
import { eventService } from "@/services/eventService";
import type { PaginationState } from "@/lib/utils/pagination.types";

interface EventContextType {
  events: Event[];
  pagination: PaginationState;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  createEvent: (data: CreateEvent) => Promise<Event | undefined>;
  fetchEvent: (id: number) => Promise<Event>;
  updateEvent: (id: number, data: UpdateEvent) => Promise<Event | undefined>;
  deleteEvent: (id: number) => Promise<void>;
  fetchPaginatedEvents: (filters?: Partial<FilterEvent> & { page?: number; limit?: number }) => Promise<void>;
  refreshData: () => Promise<void>;
  clearMessages: () => void;
  currentFilters: Partial<FilterEvent> & { page?: number; limit?: number };
  updateFilters: (newFilters: Partial<FilterEvent> & { page?: number; limit?: number }) => void;
}

export const EventContext = createContext<EventContextType | undefined>(undefined);

export function EventsProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    totalItems: 0,
    itemsPerPage: 10,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
    // optional extra counters if your PaginationState has them
    totalBottles: 0,
    available: 0,
    checkout: 0,
    others: 0,
  } as PaginationState);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [currentFilters, setCurrentFilters] = useState<Partial<FilterEvent> & { page?: number; limit?: number }>({
    search: "",
    page: 1,
    limit: 10,
  });

  const lastRequestIdRef = useRef(0);
  // Flag para prevenir actualizaciones recursivas
  const isUpdatingRef = useRef(false);
  // Referencia a la última versión de los filtros
  const filtersRef = useRef(currentFilters);
  
  // Mantener la referencia actualizada
  React.useEffect(() => {
    filtersRef.current = currentFilters;
  }, [currentFilters]);

  // Función sencilla para limpiar mensajes
  function clearMessages() {
    setError(null);
    setSuccessMessage(null);
  }

  // Actualizar filtros sin dependencias
  const updateFilters = useCallback((newFilters: Partial<FilterEvent> & { page?: number; limit?: number }) => {
    setCurrentFilters((prev) => {
      // Determinar la página basado en si se cambian ciertos filtros
      const resetPage = 
        newFilters.search !== undefined ||
        newFilters.type !== undefined ||
        newFilters.status !== undefined ||
        newFilters.dateFrom !== undefined ||
        newFilters.dateTo !== undefined;
      
      // Construir los nuevos filtros
      const updated = {
        ...prev,
        ...newFilters,
        page: resetPage ? 1 : newFilters.page ?? prev.page,
      };
      
      return updated;
    });
  }, []);

  // Función de búsqueda sin dependencias en el array
  const fetchPaginatedEvents = useCallback(async (explicitFilters?: Partial<FilterEvent> & { page?: number; limit?: number }) => {
    // Usar una bandera para prevenir recursión
    if (isUpdatingRef.current) return;
    isUpdatingRef.current = true;
    
    const requestId = ++lastRequestIdRef.current;
    clearMessages();

    try {
      setLoading(true);

      // Usar explicitFilters si están disponibles, o usar la última versión conocida de filtros
      const filtersToUse = explicitFilters || filtersRef.current;

      // Limpiar valores indefinidos/vacíos
      const cleaned = Object.fromEntries(
        Object.entries(filtersToUse).filter(([, v]) => v !== undefined && v !== "" && v !== null)
      );

      const resp: any = await eventService.getEvents(cleaned as any);

      if (requestId !== lastRequestIdRef.current) return;

      setEvents(resp.items || []);
      setPagination(resp.pagination || ({} as PaginationState));
    } catch (err) {
      if (requestId === lastRequestIdRef.current) {
        setError("Error fetching events");
        console.error("Error fetching events:", err);
      }
    } finally {
      if (requestId === lastRequestIdRef.current) {
        setLoading(false);
      }
      // Importante: restablecer la bandera cuando termine
      isUpdatingRef.current = false;
    }
  // Sin dependencias para evitar ciclos
  }, []);

  // Funciones CRUD sin dependencias en sus arrays
  const createEvent = useCallback(async (data: CreateEvent) => {
    setLoading(true);
    clearMessages();
    try {
      const created = await eventService.createEvent(data);
      // Lanzar fetching sin await para evitar bucles
      setTimeout(() => fetchPaginatedEvents(), 0);
      setSuccessMessage("Event created successfully");
      return created;
    } catch (err) {
      setError("Error creating event");
      console.error("Error creating event:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEvent = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      const ev = await eventService.fetchEvent(id);
      setSuccessMessage("Event fetched successfully");
      return ev;
    } catch (err) {
      setError("Error fetching event");
      console.error("Error fetching event:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateEvent = useCallback(async (id: number, data: UpdateEvent) => {
    setLoading(true);
    clearMessages();
    try {
      const updated = await eventService.updateEvent(id, data);
      // Lanzar fetching sin await para evitar bucles
      setTimeout(() => fetchPaginatedEvents(), 0);
      setSuccessMessage("Event updated successfully");
      return updated;
    } catch (err) {
      setError("Error updating event");
      console.error("Error updating event:", err);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEvent = useCallback(async (id: number) => {
    setLoading(true);
    clearMessages();
    try {
      await eventService.deleteEvent(id);
      // Lanzar fetching sin await para evitar bucles
      setTimeout(() => fetchPaginatedEvents(), 0);
      setSuccessMessage("Event deleted successfully");
    } catch (err) {
      setError("Error deleting event");
      console.error("Error deleting event:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Función simple para refrescar datos
  const refreshData = useCallback(() => {
    return fetchPaginatedEvents();
  }, [fetchPaginatedEvents]);

  // Memo del valor del contexto
  const value = React.useMemo(() => ({
    events,
    pagination,
    loading,
    error,
    successMessage,
    createEvent,
    fetchEvent,
    updateEvent,
    deleteEvent,
    fetchPaginatedEvents,
    refreshData,
    clearMessages,
    currentFilters,
    updateFilters,
  }), [
    events, pagination, loading, error, successMessage,
    createEvent, fetchEvent, updateEvent, deleteEvent,
    fetchPaginatedEvents, refreshData, currentFilters, updateFilters,
  ]);

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
}

export function useEvents() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error("useEvents must be used within an EventsProvider");
  return ctx;
}