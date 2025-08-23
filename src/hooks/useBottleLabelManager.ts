import { useState, useEffect, useMemo, useCallback } from 'react';
import { useBottleClient } from '@/context/BottleClientContext';
import type { ViewType } from '@/lib/constants/ui';
import { useDebounce } from './useDebounce';

// Opciones de ordenamiento
export type SortField = 'name' | 'brand' | 'category' | 'price' | 'date';
export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  direction: SortDirection;
}


export function useBottleLabelManager() {
  const {
    getPaginatedBottles,
    synchronizeBottles: clientSynchronize,
    updateBottle: clientUpdateBottle,
    loading: clientLoading,
    error: clientError,
  } = useBottleClient();

  const [viewType, setViewType] = useState<ViewType>('grid');

  // filtros / orden / paginado (server-driven)
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>({ field: 'name', direction: 'asc' });

  const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms de delay


  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(12);

  const [labels, setLabels] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  const isLoading = clientLoading;
  const error = clientError as string | null;

  const fetchPage = useCallback(
    async (page = 1, limit = itemsPerPage) => {
      try {
        const filters: any = {
          page,
          limit,
        };
        // USAR EL DEBOUNCED SEARCH TERM
        if (debouncedSearchTerm && debouncedSearchTerm.trim() !== '') {
          filters.search = debouncedSearchTerm.trim();
        }
        if (categoryFilter) filters.category = categoryFilter;
        if (sortOption?.field) {
          filters.sortField = sortOption.field;
          filters.sortDirection = sortOption.direction;
        }

        const resp = await getPaginatedBottles(filters);
        setLabels(Array.isArray(resp.items) ? resp.items : []);
        const pag = resp.pagination ?? {};
        setTotalCount(pag.totalItems ?? (resp.items?.length ?? 0));
        setTotalPages(pag.totalPages ?? Math.max(1, Math.ceil((resp.items?.length ?? 0) / limit)));
        setCurrentPage(pag.currentPage ?? page);
      } catch (e) {
        throw e;
      }
    },
    [getPaginatedBottles, debouncedSearchTerm, categoryFilter, sortOption, itemsPerPage]
  );


  // initial + reactive fetch when filters / pagination / sort change
  useEffect(() => {
    // reset to first page when filters change (search/category/sort)
    setCurrentPage(1);
  }, [categoryFilter, sortOption, itemsPerPage, debouncedSearchTerm]);

  useEffect(() => {
    // fetch whenever currentPage, itemsPerPage, searchTerm, categoryFilter, sortOption change
    fetchPage(currentPage, itemsPerPage).catch(() => {
      /* handled by client context */
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage, categoryFilter, sortOption, fetchPage, debouncedSearchTerm]);

  const refreshData = useCallback(() => fetchPage(currentPage, itemsPerPage), [fetchPage, currentPage, itemsPerPage]);

  const synchronizeBottles = useCallback(async () => {
    if (typeof clientSynchronize === 'function') {
      await clientSynchronize();
      // after client sync, refresh current page from server
      await fetchPage(currentPage, itemsPerPage);
    }
  }, [clientSynchronize, fetchPage, currentPage, itemsPerPage]);

  // updateBottle: delega al cliente; permite optimista y refresco
  const updateBottle = useCallback(
    async (id: number, payload: Record<string, any>, optimistic = true) => {
      // optimistic local update
      if (optimistic) {
        setLabels(prev => prev.map(l => (l?.id === id ? { ...l, ...payload } : l)));
      }

      if (typeof clientUpdateBottle !== 'function') {
        throw new Error('updateBottle client not available');
      }

      try {
        const resp = await clientUpdateBottle(id, payload);
        // refresh current page to ensure server state parity
        await fetchPage(currentPage, itemsPerPage);
        return resp;
      } catch (err) {
        // On error, refetch to rollback optimistic change
        await fetchPage(currentPage, itemsPerPage);
        throw err;
      }
    },
    [clientUpdateBottle, fetchPage, currentPage, itemsPerPage]
  );

  const filteredCount = labels.length;
  const categories = useMemo(() => {
    const setCat = new Set<string>();
    labels.forEach((l: any) => {
      const c = l.category ?? l.bottle?.category;
      if (c) setCat.add(c);
    });
    return Array.from(setCat).sort();
  }, [labels]);

  return {
    labels,
    allLabels: labels,
    filteredCount,
    totalCount,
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

    // Sincronización (delegada al cliente)
    synchronizeBottles,
    // Actualizar botella (delegado al cliente)
    updateBottle,
  };
}