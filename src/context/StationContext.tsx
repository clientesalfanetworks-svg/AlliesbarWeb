import type {
  FilterStationDto,
  Station,
  StationCreate,
  StationUpdate,
} from "@/core/models/station";
import type { PaginationState } from "@/lib/utils/pagination.types";
import { stationService } from "@/services/station";
import React, { createContext, useRef, useState } from "react";

export interface StationFilters extends FilterStationDto {
  sortBy?: string;
  page?: number;
  limit?: number;
}

interface StationContextType {
  stations: Station[];
  currentStation: Station | null;
  pagination: PaginationState;
  successMessage: string | null;
  currentFilter: StationFilters;
  isLoading: boolean;
  error: string | null;
  fetchStations: () => Promise<void>;
  fetchstationJobId: (jobId: string) => Promise<any>;
  fetchStationById: (id: number) => Promise<void>;
  fetchBottleSettingsById: (
    id: number,
    page: number,
    limit: number
  ) => Promise<any>;
  createStation: (stationData: StationCreate) => Promise<StationCreate>;
  updateStation: (
    id: number,
    stationData: StationUpdate
  ) => Promise<StationUpdate>;
  updateStationStock: (id: number, settingsData: any) => Promise<any>;
  changeStatus: (station: Station) => Promise<void>;
  clearError: () => void;
  fetchPaginatedStations: (filters?: StationFilters) => Promise<void>;
}

const StationContext = createContext<StationContextType | undefined>(undefined);

export const StationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [stations, setStations] = useState<Station[]>([]);
  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({
    totalItems: 0,
    itemsPerPage: 10,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
    totalBottles: 0,
    available: 0,
    checkout: 0,
    others: 0,
  });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<StationFilters>({
    isActive: false,
    search: "",
    sortBy: "updatedAt-desc",
    page: 1,
    limit: 10,
  });
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  // Ref para controlar la última petición y evitar condiciones de carrera (last-wins)
  const lastRequestIdRef = useRef(0);

  // Función para actualizar filtros
  const updateFilters = (newFilters: Partial<StationFilters>) => {
    setCurrentFilters((prev) => ({
      ...prev,
      ...newFilters,
      // Si cambian los filtros que no son de paginación, resetear a la página 1
      page:
        newFilters.isActive !== undefined || newFilters.sortBy !== undefined
          ? 1
          : newFilters.page || prev.page,
    }));
  };

  // Función para limpiar mensajes
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  // Fetch all stations
  const fetchStations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Simulate fetching data
      const response = await stationService.getAllStations();
      setStations(response as unknown as Station[]);
    } catch (err) {
      setError("Error fetching stations");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch a station by ID
  const fetchStationById = async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await stationService.getStationById(id);
      setCurrentStation(response);
    } catch (err) {
      setError(`Error fetching station with ID ${id}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch a station job by Job ID - Sin afectar el estado de loading global
  const fetchstationJobId = async (jobId: string) => {
    try { 
      const response = await stationService.getJobId(jobId);
  
      // Validación adicional para asegurar que siempre devolvamos algo válido
      if (!response || typeof response !== 'object') {
        console.warn(`StationContext: Invalid response format for job ${jobId}, returning default`);
        return {
          status: 'processing',
          progress: 0.5,
          startedAt: new Date().toISOString(),
          results: { created: 0, failed: 0, total: 100 },
          completedAt: '',
          took: ''
        };
      }
      
      return response;
    } catch (err) {
      console.error(`StationContext: Error fetching job status for ${jobId}:`, err);
      // En lugar de propagar el error, devolvemos un estado predeterminado
      // para que el componente pueda seguir mostrando algo
      return {
        status: 'processing',
        progress: 0.5,
        startedAt: new Date().toISOString(),
        results: { created: 0, failed: 0, total: 100 },
        completedAt: '',
        took: ''
      };
    }
  };

  const fetchBottleSettingsById = async (
    id: number,
    page: number,
    limit: number
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await stationService.fetchSettingsBottleById(
        id,
        page,
        limit
      );
      return response;
    } catch (err) {
      setError(`Error fetch bottle settings with station ID: ${id}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStationStock = async (id: number, data: any) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await stationService.updateSettingsStation(id, data);
      return response;
    } catch (err) {
      setError(`Error to update settings of bottles in station`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new station
  const createStation = async (
    stationData: StationCreate
  ): Promise<StationCreate> => {
    try {
      const response = await stationService.createStation(stationData);
      setStations((prev) => [...prev, response as Station]);
      return response;
    } catch (error) {
      console.error("Error creating station:", error);
      throw new Error("Error creating station");
    } finally {
      setCurrentStation(null);
    }
  };

  // Update an existing station
  const updateStation = async (
    id: number,
    stationData: StationUpdate
  ): Promise<StationUpdate> => {
    try {
      // Ensure id_user is included for Station type
      const stationToUpdate: Station = {
        ...(currentStation as Station),
        ...stationData,
      };
      const response = await stationService.updateStation(id, stationToUpdate);
      setStations((prev) =>
        prev.map((station) =>
          station.id === id ? { ...station, ...response } : station
        )
      );

      const updatedStation: StationUpdate = {
        ...stationData,
      };
      return updatedStation;
    } catch (error) {
      console.error("Error updating station:", error);
      throw new Error("Error updating station");
    } finally {
      setCurrentStation(null);
    }
  };

  // Delete a station
  const changeStatus = async (station: Station): Promise<void> => {
    try {
      const response = await stationService.changeStatus(station.id!, {
        is_active: !station.is_active,
      });
      fetchPaginatedStations(currentFilters);
      setCurrentStation(null);
      return response;
    } catch (error) {
      console.error("Error deleting station:", error);
      throw new Error("Error deleting station");
    } finally {
      setIsLoading(false);
    }
  };

  // Nueva función para obtener inventarios paginados (evita race conditions: solo la última respuesta aplica)
  const fetchPaginatedStations = async (filters?: StationFilters) => {
    // marcar request id (incremental)
    const requestId = ++lastRequestIdRef.current;
    // limpia mensajes globales siempre que empiece una petición "oficial"
    clearMessages();

    const filtersToUse = filters || currentFilters;

    try {
      // Preparar los parámetros del filtro para la API
      const apiFilters: any = { ...filtersToUse };

      // Manejar el ordenamiento
      if (filtersToUse.sortBy) {
        const [field, direction] = filtersToUse.sortBy.split("-");
        apiFilters.orderBy = field;
        apiFilters.orderDirection = direction;
        delete apiFilters.sortBy;
      }
      // Filtrar parámetros vacíos/undefined/null antes de enviarlos
      const cleanedFilters = Object.fromEntries(
        Object.entries(apiFilters).filter(([, value]) => {
          return value !== "" && value !== undefined && value !== null;
        })
      );

      // indicar carga para la llamada actual
      setIsLoading(true);
      const response = await stationService.getStations(currentFilters);

      // Si entre el envío y la respuesta hubo otra llamada, descartamos esta respuesta
      if (requestId !== lastRequestIdRef.current) {
        return;
      }

      // Aplicar resultado y filtros globales
      setStations(response.items as Station[]);
      setPagination(response.pagination as PaginationState);
      if (filters) {
        setCurrentFilters(filters);
      }
    } catch (err) {
      // Solo setear error si esta es la última respuesta
      if (requestId === lastRequestIdRef.current) {
        setError("Error fetching paginated inventories");
        console.error("Error fetching paginated inventories:", err);
      }
    } finally {
      // Solo la última llamada controla el estado loading
      if (requestId === lastRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  // Clear error
  const clearError = () => setError(null);

  const value: StationContextType = {
    stations,
    currentStation,
    isLoading,
    error,
    fetchStations,
    fetchStationById,
    fetchstationJobId,
    createStation,
    updateStation,
    changeStatus,
    clearError,
    fetchBottleSettingsById,
    updateStationStock,
    currentFilter: currentFilters,
    pagination,
    successMessage,
    fetchPaginatedStations,
  };

  return (
    <StationContext.Provider value={value}>{children}</StationContext.Provider>
  );
};

export const useStations = (): StationContextType => {
  const context = React.useContext(StationContext);
  if (!context) {
    throw new Error("useStationContext must be used within a StationProvider");
  }
  return context;
};
