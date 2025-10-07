import type { BottleStock } from "@/components/stations/StationSettingsModal";
import { useStations } from "@/context/StationContext";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useInfiniteScroll } from "./useInfiniteScroll";
import { useDebounce } from "./useDebounce";

interface Props {
  stationId: number;
  onClose: () => void;
  onSave: (stockData: any[]) => void;
}

const useStationSettings = ({ stationId, onClose, onSave }: Props) => {
  // Estado local para cambios de min_stock
  const [localStockChanges, setLocalStockChanges] = useState<
    Record<number, number>
  >({});
  const [searchTerm, setSearchTerm] = useState("");
  const { fetchBottleSettingsById, updateStationStock } = useStations();

  // Ref para controlar si ya estamos en proceso de carga
  const isLoadingRef = useRef(false);
  // Ref para evitar cargas duplicadas al inicializar
  const initialLoadDone = useRef(false);

  // Debounce del término de búsqueda
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Función para fetch con paginación - Modificada para evitar llamadas duplicadas
  const fetchBottleData = useCallback(
    async (page: number, limit: number) => {
      // Si ya estamos cargando, evitar llamadas duplicadas
      if (isLoadingRef.current) {
        console.log("Skipping duplicate fetch request");
        return {
          items: [],
          pagination: { currentPage: page, totalPages: 0, hasNextPage: false, totalItems: 0 },
        };
      }
      
      // Marcar que estamos cargando
      isLoadingRef.current = true;
      
      try {
        const response = await fetchBottleSettingsById(stationId, page, limit);
        
        return {
          items: response.items || [],
          pagination: response.pagination || {
            currentPage: page,
            totalPages: Math.ceil((response.pagination?.totalItems || 0) / limit),
            hasNextPage: response.pagination?.hasNextPage || false,
            totalItems: response.pagination?.totalItems || 0,
          },
        };
      } finally {
        // Siempre liberar el flag después de terminar, sea éxito o error
        isLoadingRef.current = false;
      }
    },
    [stationId, fetchBottleSettingsById]
  );

  // Modificar useInfiniteScroll para controlar mejor la inicialización
  const {
    items: stockItems,
    loading: isFetching,
    hasMore,
    loadMore,
    reset,
  } = useInfiniteScroll<BottleStock>({
    fetchData: fetchBottleData,
    limit: 30,
    skipInitialFetch: initialLoadDone.current, // Evitar fetch automático si ya se cargó
  });

  // Control de inicialización única
  useEffect(() => {
    if (stationId && !initialLoadDone.current) {
      initialLoadDone.current = true;
      // Cargar datos una sola vez al inicializar
      reset();
    }
  }, [stationId, reset]);

  // Reset cuando cambie la estación
  useEffect(() => {
    if (stationId) {
      setLocalStockChanges({});
    }
  }, [stationId]);

  // Filtrado optimizado con useMemo y debounce
  const filteredBottles = useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return stockItems;
    }

    const searchLower = debouncedSearchTerm.toLowerCase();
    return stockItems.filter((setting: any) => {
      return setting.bottleClient?.name?.toLowerCase().includes(searchLower);
    });
  }, [stockItems, debouncedSearchTerm]);

  // Función para obtener el valor efectivo (local o original)
  const getEffectiveMinStock = useCallback((bottle: any) => {
    return localStockChanges[bottle.id] ?? bottle.min_stock;
  }, [localStockChanges]);

  const handleStockChange = useCallback((bottleStockId: number, minStock: number) => {
    setLocalStockChanges((prev) => ({
      ...prev,
      [bottleStockId]: minStock,
    }));
  }, []);

  // Modificar handleSubmit para evitar recargas innecesarias
  const handleSubmit = useCallback(async () => {
    try {
      // Convertir cambios locales a formato de API
      const changedSettings = Object.entries(localStockChanges)
        .map(([id, minStock]) => ({
          id: parseInt(id),
          min_stock: minStock,
        }))
        .filter((setting) => {
          // Solo incluir si realmente cambió del valor original
          const original = stockItems.find((item) => item.id === setting.id);
          return original && original.min_stock !== setting.min_stock;
        });

      if (changedSettings.length === 0) {
        console.log("No changes to save");
        return false;
      }

      await updateStationStock(stationId!, { data: changedSettings });
      
      // Notificar al componente padre para que muestre el toast
      onSave(changedSettings);

      reset();

      // Limpiar cambios locales después de guardar exitosamente
      setLocalStockChanges({});

      console.log("Changes saved successfully");
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  }, [localStockChanges, stockItems, stationId, updateStationStock, onSave]);

  // Memoizar el valor de hasChanges
  const hasChanges = useMemo(() => {
    return Object.keys(localStockChanges).length > 0;
  }, [localStockChanges]);

  return {
    searchTerm,
    setSearchTerm,
    filteredBottles,
    isFetching,
    handleStockChange,
    handleSubmit,
    hasMore,
    loadMore,
    getEffectiveMinStock,
    hasChanges,
  };
};

export default useStationSettings;