import { useState, useCallback, useMemo } from 'react';
import type { BottleLabel } from '@/core/models/labelBottle'; 

interface SearchOptions {
  searchTerm: string;
  category?: string;
  brand?: string;
  priceMin?: number;
  priceMax?: number;
  country?: string;
}

export function useBottleLabelSearch(labels: BottleLabel[]) {
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    searchTerm: '',
    category: undefined,
    brand: undefined,
    priceMin: undefined,
    priceMax: undefined,
    country: undefined,
  });
  
  // Extraer opciones disponibles para filtros
  const filterOptions = useMemo(() => {
    if (!labels?.length) {
      return {
        categories: [],
        brands: [],
        countries: [],
      };
    }
    
    // Extraer valores únicos
    const categories = new Set<string>();
    const brands = new Set<string>();
    const countries = new Set<string>();
    
    labels.forEach(label => {
      if (label.bottle.category) categories.add(label.bottle.category);
      if (label.bottle.brand) brands.add(label.bottle.brand);
      if (label.bottle.countryOfOrigin) countries.add(label.bottle.countryOfOrigin);
    });
    
    return {
      categories: Array.from(categories).sort(),
      brands: Array.from(brands).sort(),
      countries: Array.from(countries).sort(),
    };
  }, [labels]);
  
  // Actualizar una opción específica
  const updateSearchOption = useCallback(<K extends keyof SearchOptions>(
    option: K, 
    value: SearchOptions[K]
  ) => {
    setSearchOptions(prev => ({
      ...prev,
      [option]: value
    }));
  }, []);
  
  // Resetear todos los filtros
  const resetFilters = useCallback(() => {
    setSearchOptions({
      searchTerm: '',
      category: undefined,
      brand: undefined,
      priceMin: undefined,
      priceMax: undefined,
      country: undefined,
    });
  }, []);
  
  // Aplicar filtros a la lista de etiquetas
  const filteredLabels = useMemo(() => {
    if (!labels?.length) return [];
    
    return labels.filter(label => {
      const { bottle } = label;
      const {
        searchTerm, category, brand, priceMin, priceMax, country
      } = searchOptions;
      
      // Búsqueda general
      const searchLower = searchTerm.toLowerCase();
      const searchMatch = !searchTerm || 
        bottle.name.toLowerCase().includes(searchLower) ||
        bottle.brand.toLowerCase().includes(searchLower) ||
        bottle.category.toLowerCase().includes(searchLower) ||
        bottle.barcode.toLowerCase().includes(searchLower);
      
      // Filtros específicos
      const categoryMatch = !category || bottle.category === category;
      const brandMatch = !brand || bottle.brand === brand;
      const countryMatch = !country || bottle.countryOfOrigin === country;
      
      // Rango de precios
      const priceMinMatch = !priceMin || bottle.retailPrice >= priceMin;
      const priceMaxMatch = !priceMax || bottle.retailPrice <= priceMax;
      
      return searchMatch && categoryMatch && brandMatch && 
             countryMatch && priceMinMatch && priceMaxMatch;
    });
  }, [labels, searchOptions]);
  
  return {
    searchOptions,
    updateSearchOption,
    resetFilters,
    filteredLabels,
    filterOptions,
    
    // Acceso directo a opciones comunes
    searchTerm: searchOptions.searchTerm,
    setSearchTerm: (value: string) => updateSearchOption('searchTerm', value),
    category: searchOptions.category,
    setCategory: (value?: string) => updateSearchOption('category', value),
  };
}