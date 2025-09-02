import { useState, useEffect, useMemo, useCallback } from 'react';
import { useBottleClient } from '@/context/BottleClientContext';
import type { ViewType } from '@/lib/constants/ui';
import { useDebounce } from './useDebounce';

// Sort options
export type SortField = 'name' | 'brand' | 'category' | 'price' | 'date';
export type SortDirection = 'asc' | 'desc';

export interface SyncToastState {
  visible: boolean;
  message: string;
  type: "info" | "success" | "error";
}

export interface SyncResult {
  created: number;
  updated: number;
  unchanged: number;
  failed: number;
  total: number;
}

export interface SyncStatus {
  status: string;
  progress: number;
  startedAt?: string;
  completedAt?: string;
  results?: SyncResult;
}

export interface SortOption {
  field: SortField;
  direction: SortDirection;
}

export function useBottleLabelManager() {
  const {
    getPaginatedBottles,
    synchronizeBottles: clientSynchronize,
    updateBottle: clientUpdateBottle,
    getSyncStatus: clientGetSyncStatus,
    loading: clientLoading,
    error: clientError,
  } = useBottleClient();

  const [viewType, setViewType] = useState<ViewType>('grid');

  // Filters / sorting / pagination (server-driven)
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>({ field: 'name', direction: 'asc' });

  const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms delay

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(12);

  const [labels, setLabels] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Sync states
  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncToast, setSyncToast] = useState<SyncToastState>({
    visible: false,
    message: "",
    type: "info",
  });
  const [syncResults, setSyncResults] = useState<SyncResult | null>(null);
  const [activePollingId, setActivePollingId] = useState<number | null>(null);

  const isLoading = clientLoading;
  const error = clientError as string | null;

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (activePollingId !== null) {
        window.clearInterval(activePollingId);
      }
    };
  }, [activePollingId]);

  const fetchPage = useCallback(
    async (page = 1, limit = itemsPerPage) => {
      try {
        const filters: any = {
          page,
          limit,
        };
        // Use debounced search term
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

  // Initial + reactive fetch when filters / pagination / sort change
  useEffect(() => {
    // Reset to first page when filters change (search/category/sort)
    setCurrentPage(1);
  }, [categoryFilter, sortOption, itemsPerPage, debouncedSearchTerm]);

  useEffect(() => {
    // Fetch whenever currentPage, itemsPerPage, searchTerm, categoryFilter, sortOption change
    fetchPage(currentPage, itemsPerPage).catch(() => {
      /* handled by client context */
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage, categoryFilter, sortOption, fetchPage, debouncedSearchTerm]);

  const refreshData = useCallback(() => fetchPage(currentPage, itemsPerPage), [fetchPage, currentPage, itemsPerPage]);

  const synchronizeWithStatus = useCallback(async () => {
    if (isSynchronizing) return;
    
    // Clear previous polling if any
    if (activePollingId !== null) {
      window.clearInterval(activePollingId);
      setActivePollingId(null);
    }
    
    setIsSynchronizing(true);
    setSyncProgress(0);
    setSyncResults(null);
    setSyncToast({
      visible: true,
      message: "Synchronizing labels...",
      type: "info",
    });

    try {
      // Start sync (POST) which ideally returns jobId
      const startResp = await clientSynchronize();
      
      const jobId =
        startResp?.jobId ||
        startResp?.syncId ||
        startResp?.id ||
        startResp?.data?.jobId ||
        startResp?.data?.syncId ||
        (typeof startResp === 'string' ? startResp : undefined);

      if (!jobId) {
        // Fallback: no jobId, refresh and mark success
        await refreshData();
        setSyncProgress(100);
        setSyncToast({
          visible: true,
          message: "Synchronization started.",
          type: "success",
        });
        setTimeout(() => setSyncToast(s => ({ ...s, visible: false })), 2500);
        setIsSynchronizing(false);
        return;
      }

      // Setup polling
      let elapsed = 0;
      const pollInterval = 2000;
      const maxTimeout = 10 * 60 * 1000; // 10 minutes
      let consecutiveErrors = 0;
      const maxErrors = 5; // Max consecutive errors before aborting
      
      const poller = window.setInterval(async () => {
        try {
          const statusResp = await clientGetSyncStatus(jobId) as SyncStatus;
          
          // Reset error counter on successful response
          consecutiveErrors = 0;
          
          // Check status - matching both lowercase and uppercase status values
          const status = String(statusResp?.status || "").toUpperCase();
          const progressFromServer = statusResp?.progress ?? null;

          if (progressFromServer != null && !Number.isNaN(Number(progressFromServer))) {
            setSyncProgress(Math.min(100, Number(progressFromServer)));
          } else {
            // Visual progress when server doesn't report it
            setSyncProgress(prev => Math.min(prev + 5, 90));
          }

          // Store results if available
          if (statusResp?.results) {
            setSyncResults(statusResp.results);
          }

          // Status checks for completion or failure
          if (status === "COMPLETED" || status === "DONE" || status === "FINISHED") {
            window.clearInterval(poller);
            setActivePollingId(null);
            setSyncProgress(100);
            
            // Show detailed results if available
            let successMessage = "Synchronization completed successfully!";
            if (statusResp?.results) {
              const r = statusResp.results;
              successMessage += ` (${r.created} created, ${r.updated} updated, ${r.unchanged} unchanged)`;
            }
            
            await refreshData();
            setSyncToast({
              visible: true,
              message: successMessage,
              type: "success",
            });
            setTimeout(() => setSyncToast(s => ({ ...s, visible: false })), 5000);
            setIsSynchronizing(false);
            return;
          } else if (status === "FAILED" || status === "ERROR") {
            window.clearInterval(poller);
            setActivePollingId(null);
            setSyncToast({
              visible: true,
              message: "Error synchronizing labels",
              type: "error",
            });
            setTimeout(() => setSyncToast(s => ({ ...s, visible: false })), 4000);
            setIsSynchronizing(false);
            return;
          }
        } catch (err) {
          consecutiveErrors++;
          console.error("Error polling sync status:", err);
          
          // Abort after too many consecutive errors
          if (consecutiveErrors >= maxErrors) {
            window.clearInterval(poller);
            setActivePollingId(null);
            setSyncToast({
              visible: true,
              message: "Connection error while monitoring synchronization",
              type: "error",
            });
            setTimeout(() => setSyncToast(s => ({ ...s, visible: false })), 4000);
            setIsSynchronizing(false);
            return;
          }
        }

        elapsed += pollInterval;
        if (elapsed >= maxTimeout) {
          window.clearInterval(poller);
          setActivePollingId(null);
          setSyncToast({
            visible: true,
            message: "Synchronization timed out. Please try again.",
            type: "error",
          });
          setIsSynchronizing(false);
          setTimeout(() => setSyncToast(s => ({ ...s, visible: false })), 4000);
        }
      }, pollInterval);

      setActivePollingId(poller);
    } catch (error) {
      console.error("Error starting synchronization:", error);
      setSyncToast({
        visible: true,
        message: "Error starting synchronization",
        type: "error",
      });
      setTimeout(() => setSyncToast(prev => ({ ...prev, visible: false })), 3000);
      setIsSynchronizing(false);
    }
  }, [
    clientSynchronize,
    clientGetSyncStatus,
    refreshData,
    activePollingId,
    isSynchronizing,
  ]);

  // Original synchronize function (without status polling)
  const synchronizeBottles = useCallback(async () => {
    if (typeof clientSynchronize === 'function') {
      await clientSynchronize();
      // After client sync, refresh current page from server
      await fetchPage(currentPage, itemsPerPage);
    }
  }, [clientSynchronize, fetchPage, currentPage, itemsPerPage]);

  // updateBottle: delegate to client; allows optimistic updates and refresh
  const updateBottle = useCallback(
    async (id: number, payload: Record<string, any>, optimistic = true) => {
      // Optimistic local update
      if (optimistic) {
        setLabels(prev => prev.map(l => (l?.id === id ? { ...l, ...payload } : l)));
      }

      if (typeof clientUpdateBottle !== 'function') {
        throw new Error('updateBottle client not available');
      }

      try {
        const resp = await clientUpdateBottle(id, payload);
        // Refresh current page to ensure server state parity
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

  // Close sync toast manually
  const closeSyncToast = useCallback(() => {
    setSyncToast(prev => ({ ...prev, visible: false }));
  }, []);

  // Función para mostrar el toast nuevamente si fue cerrado
  const showSyncToast = useCallback(() => {
    if (isSynchronizing) {
      setSyncToast(prev => ({
        ...prev,
        visible: true,
        message: "Synchronizing labels...",
        type: "info"
      }));
    }
  }, [isSynchronizing]);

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

    // Display
    viewType,
    setViewType,

    // Search and filters
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    categories,

    // Sorting
    sortOption,
    setSortOption,

    // Pagination
    currentPage,
    setCurrentPage,
    totalPages,
    itemsPerPage,
    setItemsPerPage,

    // Synchronization with polling and status
    synchronizeBottles,
    synchronizeWithStatus,
    isSynchronizing,
    syncProgress,
    syncToast,
    syncResults,
    closeSyncToast,
    showSyncToast, // <-- Nueva función exportada

    // Update bottle (delegated to client)
    updateBottle,
  };
}