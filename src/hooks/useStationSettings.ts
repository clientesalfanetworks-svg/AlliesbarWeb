
import type { BottleStock } from "@/components/stations/StationSettingsModal";
import { useStations } from "@/context/StationContext";
import { useCallback, useEffect, useState, useMemo } from "react";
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

  // Debounce del término de búsqueda
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Función para fetch con paginación
  const fetchBottleData = useCallback(
    async (page: number, limit: number) => {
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
    },
    [stationId, fetchBottleSettingsById]
  );

  const {
    items: stockItems,
    loading: isFetching,
    hasMore,
    loadMore,
    reset,
  } = useInfiniteScroll<BottleStock>({
    fetchData: fetchBottleData,
    limit: 30,
  });

  // Reset cuando cambie la estación
  useEffect(() => {
    if (stationId) {
      reset();
      setLocalStockChanges({});
    }
  }, [stationId, reset]);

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
        return;
      }

      await updateStationStock(stationId!, { data: changedSettings });
      onSave(changedSettings);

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