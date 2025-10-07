import { useState, useEffect, useCallback, useRef } from 'react';

interface InfiniteScrollOptions<T> {
  fetchData: (page: number, limit: number) => Promise<{ 
    items: T[], 
    pagination: { 
      currentPage: number; 
      totalPages: number; 
      hasNextPage: boolean; 
      totalItems: number; 
    } 
  }>;
  limit?: number;
  skipInitialFetch?: boolean; // Nueva opción para evitar la carga inicial
}

export function useInfiniteScroll<T>({ fetchData, limit = 10, skipInitialFetch = false }: InfiniteScrollOptions<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const fetchingRef = useRef(false); // Evitar múltiples llamadas simultáneas
  
  const loadInitialData = useCallback(async () => {
    if (skipInitialFetch || fetchingRef.current) {
      return;
    }
    
    fetchingRef.current = true;
    setLoading(true);
    
    try {
      const response = await fetchData(1, limit);
      setItems(response.items || []);
      setCurrentPage(1);
      setHasMore(response.pagination?.hasNextPage || false);
    } catch (error) {
      console.error("Error loading initial data:", error);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [fetchData, limit, skipInitialFetch]);

  const loadMore = useCallback(async () => {
    if (fetchingRef.current || !hasMore) {
      console.log('🚫 LoadMore blocked:', { isLoading: fetchingRef.current, hasMore });
      return;
    }

    console.log(`🔄 Loading page ${currentPage} with limit ${limit}`);

    try {
      fetchingRef.current = true;
      setLoading(true);

      const response = await fetchData(currentPage, limit);
      console.log(`✅ Received ${response.items.length} items for page ${currentPage}`, response.pagination);
      
      // Solo agregar elementos nuevos que no existan
      setItems(prev => {
        const existingIds = new Set(prev.map((item: any) => item.id));
        const newItems = response.items.filter((item: any) => !existingIds.has(item.id));
        console.log(`📦 Adding ${newItems.length} new items (${existingIds.size} existing)`);
        return [...prev, ...newItems];
      });
      
      setHasMore(response.pagination.hasNextPage);
      setCurrentPage(prev => {
        const nextPage = prev + 1;
        console.log(`📄 Next page will be: ${nextPage}`);
        return nextPage;
      });
    } catch (err) {
      console.error('❌ Error loading more items:', err);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [fetchData, currentPage, limit, hasMore]);

  const reset = useCallback(() => {
    console.log('🔄 Resetting infinite scroll');
    setItems([]);
    setCurrentPage(1);
    setHasMore(true);
    fetchingRef.current = false;
  }, []);

  // Cargar datos iniciales
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  return {
    items,
    loading,
    hasMore,
    loadMore,
    reset
  };
}