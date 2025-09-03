import type { BottleStock } from "@/components/stations/StationSettingsModal";
import { useStations } from "@/context/StationContext";
import { useCallback, useEffect, useState } from "react";
import { useInfiniteScroll } from "./useInfiniteScroll";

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

  // Función para fetch con paginación
  const fetchBottleData = useCallback(
    async (page: number, limit: number) => {
      const response = await fetchBottleSettingsById(stationId, page, limit);
    
      return {
        items: response.data || response.items || response, // adaptarse a diferentes formatos de respuesta
        pagination: response.pagination || {
          currentPage: page,
          totalPages: Math.ceil(
            (response.total || response.length || 0) / limit
          ),
          hasNextPage:
            page < Math.ceil((response.total || response.length || 0) / limit),
          totalItems: response.total || response.length || 0,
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
  } = useInfiniteScroll({
    fetchData: fetchBottleData,
    limit: 2,
  });

  // Reset cuando cambie la estación
  useEffect(() => {
    if (stationId) {
      reset();
      setLocalStockChanges({});
    }
  }, [stationId, reset]);

  const filteredBottles = stockItems.filter((setting: any) => {
    return setting.bottleClient.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
  });

  // Función para obtener el valor efectivo (local o original)
  const getEffectiveMinStock = (bottle: any) => {
    return localStockChanges[bottle.id] ?? bottle.min_stock;
  };

  const handleStockChange = (bottleStockId: number, minStock: number) => {
    setLocalStockChanges((prev) => ({
      ...prev,
      [bottleStockId]: minStock,
    }));
  };

  const handleSubmit = async () => {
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

      // Actualizar los stockItems localmente para reflejar los cambios guardados
      // NO limpiar localStockChanges hasta que se refresquen los datos del servidor

      // Opcional: Mostrar mensaje de éxito
      console.log("Changes saved successfully");
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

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
    hasChanges: Object.keys(localStockChanges).length > 0,
  };
};
export default useStationSettings;
