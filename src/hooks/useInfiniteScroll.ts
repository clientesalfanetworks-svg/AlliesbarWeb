import { useState, useEffect, useCallback, useRef } from 'react';

interface UseInfiniteScrollProps<T> {
  fetchData: (page: number, limit: number) => Promise<{
    items: T[];
    pagination: {
      currentPage: number;
      totalPages: number;
      hasNextPage: boolean;
      totalItems: number;
    };
  }>;
  limit?: number;
  initialData?: T[];
}

export function useInfiniteScroll<T>({
  fetchData,
  limit = 10,
  initialData = []
}: UseInfiniteScrollProps<T>) {
  const [items, setItems] = useState<T[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  
  // Ref para evitar llamadas duplicadas
  const isLoadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (isLoadingRef.current || !hasMore) {
      console.log('🚫 LoadMore blocked:', { isLoading: isLoadingRef.current, hasMore });
      return;
    }

    console.log(`🔄 Loading page ${page} with limit ${limit}`);

    try {
      isLoadingRef.current = true;
      setLoading(true);
      setError(null);

      const response = await fetchData(page, limit);
      console.log(`✅ Received ${response.items.length} items for page ${page}`, response.pagination);
      
      // Solo agregar elementos nuevos que no existan
      setItems(prev => {
        const existingIds = new Set(prev.map((item: any) => item.id));
        const newItems = response.items.filter((item: any) => !existingIds.has(item.id));
        console.log(`📦 Adding ${newItems.length} new items (${existingIds.size} existing)`);
        return [...prev, ...newItems];
      });
      
      setHasMore(response.pagination.hasNextPage);
      setPage(prev => {
        const nextPage = prev + 1;
        console.log(`📄 Next page will be: ${nextPage}`);
        return nextPage;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      console.error('❌ Error loading more items:', err);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  }, [fetchData, page, limit, hasMore]);

  const reset = useCallback(() => {
    console.log('🔄 Resetting infinite scroll');
    setItems([]);
    setPage(1);
    setHasMore(true);
    setError(null);
    setInitialized(false);
    isLoadingRef.current = false;
  }, []);

  // Auto-load first page SOLO UNA VEZ
  useEffect(() => {
    if (!initialized) {
      console.log('🚀 Initializing infinite scroll');
      setInitialized(true);
      loadMore();
    }
  }, [initialized, loadMore]);

  return {
    items,
    loading,
    hasMore,
    error,
    loadMore,
    reset
  };
}