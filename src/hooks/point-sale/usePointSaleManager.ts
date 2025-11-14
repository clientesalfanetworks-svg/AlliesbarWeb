import { useState, useEffect, useCallback, useRef } from "react";
import { usePointSales } from "@/context/PointSaleContext";

export const usePointSaleManager = () => {
  const ctx = usePointSales();

  // UI / filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("");
  const [taxPresent, setTaxPresent] = useState<boolean | undefined>(undefined);
  const [minTotal, setMinTotal] = useState<number>(0);
  const [stationId, setStationId] = useState<number | undefined>(undefined);
  const [maxTotal, setMaxTotal] = useState<number>(10000);
  const [viewType, setViewType] = useState<"grid" | "list">("list");
  const [sortOption, setSortOption] = useState<string>("date-desc");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  // debounce timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const {
    updateFilters,
    fetchPaginatedPointSales,
    refreshData,
    currentFilters,
  } = ctx;

  const applyFilters = useCallback(() => {
    const filters: any = {
      search: searchTerm || undefined,
      payment_method: paymentMethodFilter || undefined,
      taxPresent: taxPresent,
      id_station: stationId,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      totalMin: minTotal > 0 ? minTotal : undefined,
      totalMax: maxTotal < 10000 ? maxTotal : undefined,
    };

    if (sortOption) {
      const [field, order] = sortOption.split("-");
      filters.sortBy = field;
      filters.sortOrder = order;
    }

    updateFilters(filters);
  }, [
    searchTerm,
    paymentMethodFilter,
    taxPresent,
    stationId,
    minTotal,
    maxTotal,
    sortOption,
    updateFilters,
    dateFrom,
    dateTo,
  ]);

  const executeSearch = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    timerRef.current = setTimeout(() => {
      fetchPaginatedPointSales();
      timerRef.current = null;
    }, 300);
  }, [fetchPaginatedPointSales]);

  useEffect(() => {
    applyFilters();
    executeSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    searchTerm,
    paymentMethodFilter,
    taxPresent,
    stationId,
    minTotal,
    maxTotal,
    sortOption,
    dateFrom,
    dateTo
  ]);

  const handlePageChange = useCallback((page: number) => {
    updateFilters({ page });
    fetchPaginatedPointSales();
  }, [updateFilters, fetchPaginatedPointSales]);

  const refresh = useCallback(() => refreshData(), [refreshData]);

  const { totalPages, currentPage, itemsPerPage, hasNextPage, hasPreviousPage } = ctx.pagination;

  return {
    // data + status
    pointSales: ctx.pointSales,
    pagination: ctx.pagination,
    isLoading: ctx.loading,
    error: ctx.error,
    successMessage: ctx.successMessage,

    // filters / UI
    searchTerm,
    setSearchTerm,
    paymentMethodFilter,
    setPaymentMethodFilter,
    taxPresent,
    setTaxPresent,
    stationId,
    setStationId,
    minTotal,
    setMinTotal,
    maxTotal,
    setMaxTotal,
    sortOption,
    setSortOption,
    viewType,
    setViewType,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,

    // pagination helpers
    totalPages,
    currentPage,
    itemsPerPage,
    hasNextPage,
    hasPreviousPage,
    handlePageChange,

    // actions proxied to context
    createPointSale: ctx.createPointSale,
    updatePointSale: ctx.updatePointSale,
    deletePointSale: ctx.deletePointSale,
    fetchPointSale: ctx.fetchPointSale,
    refreshData: refresh,

    // counts
    filteredCount: ctx.pointSales.length,
    totalCount: ctx.pagination.totalItems,

    // new exports
    currentFilters,
    updateFilters,
    fetchPaginatedPointSales,
  };
};

export default usePointSaleManager;