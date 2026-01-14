import { useState, useEffect, useMemo } from 'react';
import { useInventories } from '@/context/InventoryContext';

// Tipos de visualización reutilizables para inventario
export type ViewType = 'grid' | 'table';

// Definir el tipo SortOption igual que en InventoryLabelSearch
export type SortOption = {
  field: 'bottleName' | 'status' | 'salePrice' | 'stationId';
  direction: 'asc' | 'desc';
};

// Definir los estados permitidos como constantes
export const VALID_STATUSES = [
  'NEW', 
  'CHECK_OUT', // Corregido (antes era CHECKOUT)
  'CHECK_IN',  // Añadido (faltaba)
  'BROKEN', 
  'COURTESY', 
  'FINISHED'
] as const;

export type InventoryStatus = typeof VALID_STATUSES[number];

export function useInventoryLabelManager() {
  // Usamos el contexto de inventario en lugar del contexto de etiquetas
  const {
    inventories,
    fetchPaginatedInventories,
    currentFilters,
    updateFilters,
    loading: isLoading,
    error,
    pagination,
  } = useInventories();

  const [viewType, setViewType] = useState<ViewType>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('NEW'); // Por defecto filtrar por "NEW"
  const [invoiceFilter, setInvoiceFilter] = useState<string>(''); // Nuevo: filtro de factura
  const [sortOption, setSortOption] = useState<SortOption>({ 
    field: 'bottleName',
    direction: 'desc' 
  });
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Agregar una función auxiliar para actualizar filtros y hacer la petición en un solo paso
  const updateFiltersAndFetch = (newFilters: Record<string, any>) => {
    const updatedFilters = {
      ...currentFilters,
      ...newFilters,
    };
    
    updateFilters(newFilters);
    
    // Siempre hacer la petición cuando se actualiza algún filtro
    fetchPaginatedInventories(updatedFilters);
  };

  // Cargar inventarios al montar el componente, con el filtro de status "NEW"
  useEffect(() => {
    fetchPaginatedInventories({
      ...currentFilters,
      status: 'NEW',
      limit: itemsPerPage,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Actualizar cuando cambia el itemsPerPage
  useEffect(() => {
    fetchPaginatedInventories({
      ...currentFilters,
      limit: itemsPerPage,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsPerPage]);

  // Manejar cambio en la búsqueda
  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    updateFiltersAndFetch({ search: term, page: 1 });
  };

  // Manejar cambio en el filtro de estado
  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    updateFiltersAndFetch({ status: status || undefined, page: 1 });
  };

  // Manejar cambio en el filtro de factura
  const handleInvoiceFilterChange = (invoice: string) => {
    setInvoiceFilter(invoice);
    updateFiltersAndFetch({ invoice_number: invoice || undefined, page: 1 });
  };

  // Modificar el manejador para aceptar el tipo correcto
  const handleSortOptionChange = (option: SortOption) => {
    setSortOption(option);
    // Mapear los campos del SortOption a los nombres de campo que espera la API
    const apiFieldMap: Record<string, string> = {
      'bottleName': 'name',
      'salePrice': 'price',
      'stationId': 'station',
      'status': 'status'
    };
    
    const apiField = apiFieldMap[option.field] || option.field;
    
    updateFiltersAndFetch({ 
      sortBy: `${apiField}-${option.direction}`, 
      page: 1 
    });
  };

  // Manejar cambio de página
  const setCurrentPage = (page: number) => {
    updateFiltersAndFetch({ page });
  };

  // Obtener la lista de estados válidos
  const statuses = useMemo(() => {
    return VALID_STATUSES;
  }, []);

  // Transformar inventarios a formato de etiquetas para mantener compatibilidad con el componente
  const labels = useMemo(() => {
    return inventories.map(inventory => ({
      id: inventory.id,
      inventory: inventory,
      QR: inventory.QRCode || '',
    }));
  }, [inventories]);

  // Función para sincronizar inventarios (recargar los datos)
  const synchronizeInventories = () => {
    return fetchPaginatedInventories({
      ...currentFilters,
      page: 1,
    });
  };

  // Página actual y total de páginas
  const currentPage = pagination?.currentPage || 1;
  const totalPages = pagination?.totalPages || 1;

  return {
    isLoading,
    error,
    viewType,
    setViewType,
    labels,
    filteredCount: pagination?.totalItems || 0,
    totalCount: pagination?.totalBottles || 0,
    refreshData: synchronizeInventories,
    searchTerm,
    setSearchTerm: handleSearchChange,
    statusFilter,
    setStatusFilter: handleStatusFilterChange,
    invoiceFilter,
    setInvoiceFilter: handleInvoiceFilterChange,
    statuses,
    sortOption,
    setSortOption: handleSortOptionChange,
    currentPage,
    setCurrentPage,
    totalPages,
    itemsPerPage,
    setItemsPerPage: (newItemsPerPage: number) => {
      setItemsPerPage(newItemsPerPage);
    },
    synchronizeInventories,
  };
}