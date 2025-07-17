import { useState, useEffect, useMemo } from 'react';
import { useBottleLabelContext } from '@/context/BottleLabelContext';
import { useBottles } from '@/context/BottlesContext';

// Tipos de visualización
export type ViewType = 'grid' | 'table';

// Opciones de ordenamiento
export type SortField = 'name' | 'brand' | 'category' | 'price' | 'date';
export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  direction: SortDirection;
}

export function useBottleLabelManager() {
  const { bottleLabels, fetchBottleLabels, isLoading, error } = useBottleLabelContext();
  const { synchronizeBottles } = useBottles();
  const [viewType, setViewType] = useState<ViewType>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [sortOption, setSortOption] = useState<SortOption>({ field: 'name', direction: 'asc' });

  // Búsqueda y filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  // Recargar datos
  const refreshData = () => {
    fetchBottleLabels();
  };

  // Obtener categorías únicas para filtros
  const categories = useMemo(() => {
    if (!bottleLabels?.length) return [];

    const uniqueCategories = new Set(
      bottleLabels.map(label => label.bottle.category)
    );
    return Array.from(uniqueCategories).sort();
  }, [bottleLabels]);

  // Filtrar etiquetas según búsqueda y filtros
  const filteredLabels = useMemo(() => {
    if (!bottleLabels?.length) return [];

    return bottleLabels.filter(label => {
      // Filtro por término de búsqueda
      const searchMatch = searchTerm === '' ||
        label.bottle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        label.bottle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        label.bottle.barcode.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtro por categoría
      const categoryMatch = categoryFilter === '' ||
        label.bottle.category === categoryFilter;

      return searchMatch && categoryMatch;
    });
  }, [bottleLabels, searchTerm, categoryFilter]);

  // Ordenar etiquetas
  const sortedLabels = useMemo(() => {
    if (!filteredLabels?.length) return [];

    return [...filteredLabels].sort((a, b) => {
      let compareA, compareB;

      // Determinar los valores a comparar según el campo
      switch (sortOption.field) {
        case 'name':
          compareA = a.bottle.name;
          compareB = b.bottle.name;
          break;
        case 'brand':
          compareA = a.bottle.brand;
          compareB = b.bottle.brand;
          break;
        case 'category':
          compareA = a.bottle.category;
          compareB = b.bottle.category;
          break;
        case 'price':
          compareA = a.bottle.retailPrice;
          compareB = b.bottle.retailPrice;
          break;
        case 'date':
          compareA = new Date(a.bottle.productionDate).getTime();
          compareB = new Date(b.bottle.productionDate).getTime();
          break;
        default:
          compareA = a.bottle.name;
          compareB = b.bottle.name;
      }

      // Ordenar según dirección
      if (sortOption.direction === 'asc') {
        return compareA > compareB ? 1 : -1;
      } else {
        return compareA < compareB ? 1 : -1;
      }
    });
  }, [filteredLabels, sortOption]);

  // Paginación
  const totalPages = Math.ceil(sortedLabels.length / itemsPerPage);

  const paginatedLabels = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedLabels.slice(start, end);
  }, [sortedLabels, currentPage, itemsPerPage]);

  // Asegurar que la página actual sea válida cuando cambian los datos
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  return {
    labels: paginatedLabels,
    allLabels: bottleLabels,
    filteredCount: filteredLabels.length,
    totalCount: bottleLabels?.length || 0,
    isLoading,
    error,
    refreshData,

    // Visualización
    viewType,
    setViewType,

    // Búsqueda y filtros
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    categories,

    // Ordenación
    sortOption,
    setSortOption,

    // Paginación
    currentPage,
    setCurrentPage,
    totalPages,
    itemsPerPage,
    setItemsPerPage,

    // Funciones de sincronización
    synchronizeBottles,
  };
}