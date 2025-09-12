import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { Bottle, UpdateBottlePayload } from "@/core/models/bottle";
import { bottlesService } from "@/services/bottlesService";

interface BottlesCatalogContextType {
  bottles: Bottle[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  refreshData: (options?: {
    suppressLoading?: boolean;
    page?: number;
    limit?: number;
    activatePaginated?: boolean;
    filters?: Record<string, any>;
  }) => Promise<any>;
  pagination: any | null;
  createBottle: (user: Omit<Bottle, "id">) => Promise<Bottle>;
  updateBottle: (id: number, data: UpdateBottlePayload) => Promise<any>;
  clearMessages: () => void;
  importFromCsv: (
    file: File,
    options?: {
      suppressGlobalMessage?: boolean;
      suppressGlobalLoading?: boolean;
    }
  ) => Promise<{
    success: boolean;
    totalProcessed?: number;
    jobId?: string;
    successCount?: number;
    errorCount?: number;
    errors?: Array<{ row: number; error: string }>;
    message?: string;
  }>;
  getSyncStatus: (jobId: string) => Promise<any>;
}

// Crear el contexto
export const BottlesCatalogContext = createContext<
  BottlesCatalogContextType | undefined
>(undefined);

// Provider component
export function BottlesCatalogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [pagination, setPagination] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // clearMessages memoizado
  const clearMessagesCb = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  // Cargar bottles (acepta filtros que se pasarán al endpoint paginado)
  const fetchBottles = useCallback(
    async (options?: {
      suppressLoading?: boolean;
      page?: number;
      limit?: number;
      activatePaginated?: boolean;
      filters?: Record<string, any>;
    }) => {
      if (!options?.suppressLoading) setLoading(true);
      try {
        const page = options?.page ?? 1;
        const limit = options?.limit ?? 20;
        const activatePaginated = options?.activatePaginated ?? true;
        const filters = options?.filters ?? {};

        // Construir payload para el servicio paginado
        const payload = {
          ...filters,
          activatePaginated,
          page,
          limit,
        };

        const data = await bottlesService.getPaginatedBottles(payload as any);

        // Normalizar respuesta paginada a items + pagination
        let items: any[] = [];
        if (data?.items && Array.isArray(data.items)) {
          items = data.items;
        } else if (Array.isArray(data)) {
          items = data;
        } else if ((data as any)?.data && Array.isArray((data as any).data)) {
          items = (data as any).data;
        } else if (
          (data as any)?.bottles &&
          Array.isArray((data as any).bottles)
        ) {
          items = (data as any).bottles;
        } else {
          const possibleArray = Object.values(data || {}).find((v) =>
            Array.isArray(v)
          );
          if (Array.isArray(possibleArray)) items = possibleArray as any[];
        }

        if (!Array.isArray(items)) items = [];

        setBottles(items);
        setPagination(data?.pagination ?? null);
        return data;
      } catch (err: any) {
        console.error("Error fetching bottles:", err);
        setError(err?.message || "Error fetching bottles");
      } finally {
        if (!options?.suppressLoading) setLoading(false);
      }
    },
    []
  );

    // NUEVO: consultar estado de sincronización por jobId
    const getSyncStatus = useCallback(async (jobId: string) => {
      // no activamos global loading aquí, solo reutilizamos clientService
      try {
        const resp = await bottlesService.getImportStatus(jobId);
        return resp;
      } catch (err: any) {
        // no sobrescribimos mensajes globales, solo relanzamos
        throw err;
      }
    }, [bottlesService]);

  // Refrescar datos (ahora acepta filtros) - memoizado
  const refreshData = useCallback(
    async (options?: {
      suppressLoading?: boolean;
      page?: number;
      limit?: number;
      activatePaginated?: boolean;
      filters?: Record<string, any>;
    }) => {
      const data =  await fetchBottles(options);
      return data;
    },
    [fetchBottles]
  );

  // Importar botellas desde CSV (memoizado)
  const importFromCsv = useCallback(
    async (
      file: File,
      options?: {
        suppressGlobalMessage?: boolean;
        suppressGlobalLoading?: boolean;
      }
    ) => {
      if (!options?.suppressGlobalLoading) setLoading(true);
      if (!options?.suppressGlobalMessage) clearMessagesCb();
      try {
        const result = await bottlesService.importBottlesFromCsv(file);

        if (result.success) {
          if (!options?.suppressGlobalMessage) {
            setSuccessMessage(result.message || "Importación completada");
          }
          await fetchBottles({
            suppressLoading: !!options?.suppressGlobalLoading,
          });
        } else {
          if (!options?.suppressGlobalMessage) {
            setError(result.message || "Error al importar CSV");
          }
        }

        return result;
      } catch (err: any) {
        console.error("Error importing CSV in context:", err);
        if (!options?.suppressGlobalMessage) {
          setError(err?.message || "Error al importar CSV");
        }
        return {
          success: false,
          message: err?.message || "Error al importar CSV",
          errors: [],
        };
      } finally {
        if (!options?.suppressGlobalLoading) setLoading(false);
      }
    },
    [fetchBottles]
  );

  // Crear botella (memoizado)
  const createBottle = useCallback(
    async (bottleData: Omit<Bottle, "id">) => {
      setLoading(true);
      clearMessagesCb();
      try {
        const newBottle = await bottlesService.createBottle(bottleData);
        await fetchBottles(); // Refrescar la lista después de crear
        setError(null);
        return newBottle;
      } catch (err) {
        setError("Error al crear la botella");
        console.error("Error creating bottle:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchBottles]
  );

  // Update bottle (memoizado)
  const updateBottle = useCallback(
    async (id: number, data: UpdateBottlePayload) => {
      setLoading(true);
      clearMessagesCb();
      try {
        const updated = await bottlesService.updateBottle(id, data);
        await fetchBottles(); // Refresca la lista después de actualizar
        setError(null);
        return updated;
      } catch (err) {
        setError("Error al actualizar la botella");
        console.error("Error updating bottle:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchBottles]
  );

  // Efecto para cargar los usuarios al montar el componente
  useEffect(() => {
    fetchBottles();
  }, [fetchBottles]);

  const value = useMemo(
    () => ({
      bottles,
      loading,
      error,
      successMessage,
      refreshData,
      pagination,
      createBottle,
      updateBottle,
      clearMessages: clearMessagesCb,
      importFromCsv,
      getSyncStatus
    }),
    [
      bottles,
      loading,
      error,
      successMessage,
      refreshData,
      pagination,
      createBottle,
      updateBottle,
      clearMessagesCb,
      importFromCsv,
      getSyncStatus
    ]
  );

  return (
    <BottlesCatalogContext.Provider value={value}>
      {children}
    </BottlesCatalogContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useBottlesCatalog() {
  const context = useContext(BottlesCatalogContext);
  if (!context) {
    throw new Error(
      "useBottlesCatalog must be used within a BottlesCatalogProvider"
    );
  }
  return context;
}
