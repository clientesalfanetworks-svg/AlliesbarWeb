import { useState, useEffect, useCallback, useRef } from "react";
import { useCocktails } from "@/context/CocktailContext";
import { CategoryCocktailMenu } from "@/core/models/cocktail";

export const useCocktailManager = () => {
  const cocktailsContext = useCocktails();

  // UI / filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryCocktailMenu | "">("");
  const [isAlcoholicFilter, setIsAlcoholicFilter] = useState<boolean | "">("");
  const [priceRange, setPriceRange] = useState<{ min?: number; max?: number }>({});
  const [viewType, setViewType] = useState<"grid" | "list">("list");
  const [sortOption, setSortOption] = useState<string>("name-asc");

  // debounce timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // stable references from context
  const { updateFilters, fetchPaginatedCocktails } = cocktailsContext;

  const applyFilters = useCallback(() => {
    const filters: any = {
      search: searchTerm || undefined,
      category: categoryFilter || undefined,
      isAlcoholic: isAlcoholicFilter === "" ? undefined : isAlcoholicFilter,
      priceMin: priceRange.min,
      priceMax: priceRange.max,
    };

    if (sortOption) {
      const [field, order] = sortOption.split("-");
      filters.sortBy = field;
      filters.sortOrder = order;
    }

    updateFilters(filters);
  }, [searchTerm, categoryFilter, isAlcoholicFilter, priceRange, sortOption, updateFilters]);

  const executeSearch = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    timerRef.current = setTimeout(() => {
      fetchPaginatedCocktails();
      timerRef.current = null;
    }, 300);
  }, [fetchPaginatedCocktails]);

  // apply + execute when any filter/UI option changes
  useEffect(() => {
    applyFilters();
    executeSearch();
  }, [searchTerm, categoryFilter, isAlcoholicFilter, priceRange, sortOption, applyFilters, executeSearch]);

  const setCurrentPage = useCallback((page: number) => {
    updateFilters({ page });
    fetchPaginatedCocktails();
  }, [updateFilters, fetchPaginatedCocktails]);

  const refreshData = useCallback(() => cocktailsContext.refreshData(), [cocktailsContext]);

  const { totalPages, currentPage, itemsPerPage } = cocktailsContext.pagination;

  return {
    cocktails: cocktailsContext.cocktails,
    pagination: cocktailsContext.pagination,
    isLoading: cocktailsContext.loading,
    error: cocktailsContext.error,

    // filters + UI
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    isAlcoholicFilter,
    setIsAlcoholicFilter,
    priceRange,
    setPriceRange,
    sortOption,
    setSortOption,
    viewType,
    setViewType,

    // pagination helpers
    totalPages,
    currentPage,
    itemsPerPage,
    setCurrentPage,

    // actions
    createCocktail: cocktailsContext.createCocktail,
    updateCocktail: cocktailsContext.updateCocktail,
    deleteCocktail: cocktailsContext.deleteCocktail,
    fetchCocktail: cocktailsContext.fetchCocktail,
    refreshData,

    // counts
    filteredCount: cocktailsContext.cocktails.length,
    totalCount: cocktailsContext.pagination.totalItems,
  };
};

export default useCocktailManager;