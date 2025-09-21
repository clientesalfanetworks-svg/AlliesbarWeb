import { useState, useEffect, useCallback, useRef } from "react";
import { useEvents } from "@/context/EventContext";
import type { StatusEvent } from "@/core/models/event";

export const useEventManager = () => {
  const eventContext = useEvents();
  
  // Estados locales para la gestión de filtros y UI
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusEvent | "">("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [viewType, setViewType] = useState<"grid" | "list">("list");
  const [sortOption, setSortOption] = useState<string>("date-desc");
  const [eventTypes, setEventTypes] = useState<string[]>([]);
  
  // Ref para controlar si ya se ha hecho la primera carga
  const initialLoadDone = useRef(false);
  // Ref para timer de debounce
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Obtener tipos de eventos únicos
  useEffect(() => {
    if (eventContext.events.length > 0) {
      const types = Array.from(new Set(
        eventContext.events
          .map((event) => event.type)
          .filter((type): type is string => !!type)
      ));
      setEventTypes(types);
    }
  }, [eventContext.events]);

  // SOLUCIÓN: Extraemos las funciones estables para evitar dependencias cambiantes
  const { updateFilters, fetchPaginatedEvents } = eventContext;

  // Función para aplicar filtros sin disparar la búsqueda automáticamente
  const applyFilters = useCallback(() => {
    const filters: any = {
      search: searchTerm || undefined,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
      dateFrom: dateFromFilter || undefined,
      dateTo: dateToFilter || undefined,
    };

    // Aplicar ordenamiento
    if (sortOption) {
      const [field, direction] = sortOption.split('-');
      filters.sortBy = field;
      filters.sortDir = direction.toUpperCase();
    }

    // Solo actualiza los filtros en el contexto
    updateFilters(filters);
  }, [
    searchTerm, statusFilter, typeFilter, dateFromFilter, 
    dateToFilter, sortOption, updateFilters
  ]);

  // Función para ejecutar la búsqueda después de que los filtros se han aplicado
  const executeSearch = useCallback(() => {
    // Cancelar cualquier búsqueda pendiente
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Programar una nueva búsqueda con debounce
    timerRef.current = setTimeout(() => {
      fetchPaginatedEvents();  // Usa los filtros que ya están en el contexto
      timerRef.current = null;
    }, 300);
  }, [fetchPaginatedEvents]);

  // Efecto para aplicar filtros cuando cambien
  useEffect(() => {
    // Evita la primera ejecución (será manejada por refreshData)
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      return;
    }
    
    applyFilters();
    executeSearch();
    
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [
    searchTerm, statusFilter, typeFilter, dateFromFilter, 
    dateToFilter, sortOption, applyFilters, executeSearch
  ]);

  // Controlador de cambio de página optimizado
  const setCurrentPage = useCallback((page: number) => {
    updateFilters({ page });
    fetchPaginatedEvents();
  }, [updateFilters, fetchPaginatedEvents]);
  
  // Función para refrescar los datos manualmente
  const refreshData = useCallback(() => {
    return eventContext.refreshData();
  }, [eventContext.refreshData]);

  // Propiedad computada para obtener los datos de paginación
  const { totalPages, currentPage, itemsPerPage } = eventContext.pagination;

  return {
    // Pasar los datos del contexto
    events: eventContext.events,
    pagination: eventContext.pagination,
    isLoading: eventContext.loading,
    error: eventContext.error,
    
    // Filtros y ordenamiento
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    dateFromFilter, 
    setDateFromFilter,
    dateToFilter,
    setDateToFilter,
    sortOption,
    setSortOption,
    
    // Vista y paginación
    viewType,
    setViewType,
    totalPages,
    currentPage,
    itemsPerPage,
    setCurrentPage,
    
    // Acciones CRUD
    createEvent: eventContext.createEvent,
    updateEvent: eventContext.updateEvent,
    deleteEvent: eventContext.deleteEvent,
    fetchEvent: eventContext.fetchEvent,
    refreshData,
    
    // Datos para filtros
    eventTypes,
    
    // Contadores
    filteredCount: eventContext.events.length,
    totalCount: eventContext.pagination.totalItems,
  };
};