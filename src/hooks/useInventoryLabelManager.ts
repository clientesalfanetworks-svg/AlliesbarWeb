import { useState, useEffect, useMemo } from 'react';
import { useInventoryLabelContext } from '@/context/InventoryLabelContext';
import type { LabelInventory } from '@/core/models/labelInventory';

// Tipos de visualización reutilizables para inventario
export type ViewType = 'grid' | 'table';

export function useInventoryLabelManager() {
  const {
    inventoryLabels,
    fetchInventoryLabels,
    isLoading,
    error,
  } = useInventoryLabelContext();

  const [viewType, setViewType] = useState<ViewType>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  // Default sort by barcode (or any valid field)
  const [sortOption, setSortOption] = useState<any>({ field: 'barcode', direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Fetch labels on mount (solo una vez)
  useEffect(() => {
    fetchInventoryLabels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // <-- SOLO array vacío, no depende de fetchInventoryLabels

  // Filtering
  const filteredLabels = useMemo(() => {
    if (!inventoryLabels) return [];
    return inventoryLabels.filter(label => {
      if (!label || !label.inventory) return false;
      const inv = label.inventory;
      const search = searchTerm.toLowerCase();
      // Search by barcode, salePrice (as string), or status
      const matchesSearch =
        (inv.barcode && inv.barcode.toLowerCase().includes(search)) ||
        (inv.salePrice && inv.salePrice.toString().includes(search)) ||
        (inv.status && inv.status.toLowerCase().includes(search));
      const matchesStatus = !statusFilter || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [inventoryLabels, searchTerm, statusFilter]);

  // Sorting
  const sortedLabels = useMemo(() => {
    if (!filteredLabels.length) return [];
    return [...filteredLabels].sort((a, b) => {
      if (!a.inventory || !b.inventory) return 0;
      const invA = a.inventory;
      const invB = b.inventory;
      switch (sortOption.field) {
        case 'barcode':
          return sortOption.direction === 'asc'
            ? (invA.barcode || '').localeCompare(invB.barcode || '')
            : (invB.barcode || '').localeCompare(invA.barcode || '');
        case 'status':
          return sortOption.direction === 'asc'
            ? (invA.status || '').localeCompare(invB.status || '')
            : (invB.status || '').localeCompare(invA.status || '');
        case 'salePrice':
          return sortOption.direction === 'asc'
            ? (invA.salePrice || 0) - (invB.salePrice || 0)
            : (invB.salePrice || 0) - (invA.salePrice || 0);
        case 'stationId':
          return sortOption.direction === 'asc'
            ? (invA.stationId || 0) - (invB.stationId || 0)
            : (invB.stationId || 0) - (invA.stationId || 0);
        default:
          return 0;
      }
    });
  }, [filteredLabels, sortOption]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedLabels.length / itemsPerPage));
  const paginatedLabels = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedLabels.slice(start, start + itemsPerPage);
  }, [sortedLabels, currentPage, itemsPerPage]);

  // Statuses for filter dropdown
  const statuses = useMemo(() => {
    if (!inventoryLabels) return [];
    return Array.from(new Set(inventoryLabels.map(l => l.inventory.status)));
  }, [inventoryLabels]);

  return {
    isLoading,
    error,
    viewType,
    setViewType,
    labels: paginatedLabels,
    filteredCount: filteredLabels.length,
    totalCount: inventoryLabels ? inventoryLabels.length : 0,
    refreshData: fetchInventoryLabels,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    statuses,
    sortOption,
    setSortOption,
    currentPage,
    setCurrentPage,
    totalPages,
    itemsPerPage,
    setItemsPerPage,
    synchronizeInventories: fetchInventoryLabels,
  };
}