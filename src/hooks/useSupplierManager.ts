import { useState, useEffect, useCallback, useRef } from "react";
import { useSuppliers } from "@/context/SupplierContext";

export const useSupplierManager = () => {
  const supplierContext = useSuppliers();
  
  // Estados locales para la gestión de filtros y UI
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive" | "">("");
  const [countryFilter, setCountryFilter] = useState("");
  const [viewType, setViewType] = useState<"grid" | "list">("list");
  const [sortOption, setSortOption] = useState<string>("name-asc");
  const [supplierCountries, setSupplierCountries] = useState<string[]>([]);
  
  // Ref para controlar si ya se ha hecho la primera carga
  const initialLoadDone = useRef(false);
  // Ref para timer de debounce
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Obtener países únicos de proveedores
  useEffect(() => {
    if (supplierContext.suppliers.length > 0) {
      const countries = Array.from(new Set(
        supplierContext.suppliers
          .map((supplier) => supplier.country)
          .filter((country): country is string => !!country)
      ));
      setSupplierCountries(countries);
    }
  }, [supplierContext.suppliers]);

  // SOLUCIÓN: Extraemos las funciones estables para evitar dependencias cambiantes
  const { updateFilters, fetchPaginatedSuppliers } = supplierContext;

  // Función para aplicar filtros sin disparar la búsqueda automáticamente
  const applyFilters = useCallback(() => {
    const filters: any = {
      search: searchTerm || undefined,
      active: statusFilter === "active" ? true : statusFilter === "inactive" ? false : undefined,
      country: countryFilter || undefined,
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
    searchTerm, statusFilter, countryFilter, sortOption, updateFilters
  ]);

  // Función para ejecutar la búsqueda después de que los filtros se han aplicado
  const executeSearch = useCallback(() => {
    // Cancelar cualquier búsqueda pendiente
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Programar una nueva búsqueda con debounce
    timerRef.current = setTimeout(() => {
      fetchPaginatedSuppliers();  // Usa los filtros que ya están en el contexto
      timerRef.current = null;
    }, 300);
  }, [fetchPaginatedSuppliers]);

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
    searchTerm, statusFilter, countryFilter, sortOption, applyFilters, executeSearch
  ]);

  // Controlador de cambio de página optimizado
  const setCurrentPage = useCallback((page: number) => {
    updateFilters({ page });
    fetchPaginatedSuppliers();
  }, [updateFilters, fetchPaginatedSuppliers]);
  
  // Función para refrescar los datos manualmente
  const refreshData = useCallback(() => {
    return supplierContext.refreshData();
  }, [supplierContext.refreshData]);

  // Propiedad computada para obtener los datos de paginación
  const { totalPages, currentPage, itemsPerPage } = supplierContext.pagination;

  return {
    // Pasar los datos del contexto
    suppliers: supplierContext.suppliers,
    pagination: supplierContext.pagination,
    isLoading: supplierContext.loading,
    error: supplierContext.error,
    
    // Filtros y ordenamiento
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    countryFilter,
    setCountryFilter,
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
    createSupplier: supplierContext.createSupplier,
    updateSupplier: supplierContext.updateSupplier,
    deleteSupplier: supplierContext.deleteSupplier,
    fetchSupplier: supplierContext.fetchSupplier,
    refreshData,
    
    // Datos para filtros
    supplierCountries,
    
    // Contadores
    filteredCount: supplierContext.suppliers.length,
    totalCount: supplierContext.pagination.totalItems,
  };
};