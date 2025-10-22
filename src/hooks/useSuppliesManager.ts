import { useState, useEffect, useCallback, useRef } from "react";
import { useSupplies } from "@/context/SuppliesContext";
import { TypeSupplies } from "@/core/models/supplies";

export const useSuppliesManager = () => {
  const suppliesContext = useSupplies();
  
  // Estados locales para la gestión de filtros y UI
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeSupplies | "">("");
  const [expirationDateRange, setExpirationDateRange] = useState<{start?: string, end?: string}>({});
  const [viewType, setViewType] = useState<"grid" | "list">("list");
  const [sortOption, setSortOption] = useState<string>("name-asc");
  
  // Ref para timer de debounce
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // SOLUCIÓN: Extraemos las funciones estables para evitar dependencias cambiantes
  const { updateFilters, fetchPaginatedSupplies } = suppliesContext;

  // Función para aplicar filtros sin disparar la búsqueda automáticamente
  const applyFilters = useCallback(() => {
    const filters: any = {
      search: searchTerm || undefined,
      type: typeFilter || undefined,
      expirationStartDate: expirationDateRange.start,
      expirationEndDate: expirationDateRange.end,
    };

    // Aplicar ordenamiento
    if (sortOption) {
      const [field, order] = sortOption.split('-');
      filters.sortBy = field;
      filters.sortOrder = order;
    }

    // Solo actualiza los filtros en el contexto
    updateFilters(filters);
  }, [
    searchTerm, typeFilter, expirationDateRange, sortOption, updateFilters
  ]);

  // Función para ejecutar la búsqueda después de que los filtros se han aplicado
  const executeSearch = useCallback(() => {
    // Cancelar cualquier búsqueda pendiente
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    
    // Programar una nueva búsqueda con debounce
    timerRef.current = setTimeout(() => {
      fetchPaginatedSupplies();
      timerRef.current = null;
    }, 300);
  }, [fetchPaginatedSupplies]);

  // Efecto para aplicar filtros cuando cambien
  useEffect(() => {
    applyFilters();
    executeSearch();
  }, [
    searchTerm, typeFilter, expirationDateRange, sortOption, applyFilters, executeSearch
  ]);

  // Controlador de cambio de página optimizado
  const setCurrentPage = useCallback((page: number) => {
    updateFilters({ page });
    fetchPaginatedSupplies();
  }, [updateFilters, fetchPaginatedSupplies]);
  
  // Función para refrescar los datos manualmente
  const refreshData = useCallback(() => {
    return suppliesContext.refreshData();
  }, [suppliesContext.refreshData]);

  // Propiedad computada para obtener los datos de paginación
  const { totalPages, currentPage, itemsPerPage } = suppliesContext.pagination;

  return {
    supplies: suppliesContext.supplies,
    pagination: suppliesContext.pagination,
    isLoading: suppliesContext.loading,
    error: suppliesContext.error,
    searchTerm,
    setSearchTerm,
    typeFilter,
    setTypeFilter,
    expirationDateRange,
    setExpirationDateRange,
    sortOption,
    setSortOption,
    viewType,
    setViewType,
    totalPages,
    currentPage,
    itemsPerPage,
    setCurrentPage,
    createSupply: suppliesContext.createSupply,
    updateSupply: suppliesContext.updateSupply,
    deleteSupply: suppliesContext.deleteSupply,
    fetchSupply: suppliesContext.fetchSupply,
    refreshData,
    filteredCount: suppliesContext.supplies.length,
    totalCount: suppliesContext.pagination.totalItems,
  };
};
