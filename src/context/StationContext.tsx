import type {
  Station,
  StationCreate,
  StationUpdate,
} from "@/core/models/station";
import { stationService } from "@/services/station";
import React, { createContext } from "react";

interface StationContextType {
  stations: Station[];
  currentStation: Station | null;
  isLoading: boolean;
  error: string | null;
  fetchStations: () => Promise<void>;
  fetchStationById: (id: number) => Promise<void>;
  fetchBottleSettingsById: (id: number) => Promise<any>;
  createStation: (stationData: StationCreate) => Promise<StationCreate>;
  updateStation: (
    id: number,
    stationData: StationUpdate,
  ) => Promise<StationUpdate>;
  updateStationStock: (id: number, settingsData: any) => Promise<any>;
  deleteStation: (id: number) => Promise<void>;
  clearError: () => void;
}

const StationContext = createContext<StationContextType | undefined>(undefined);

export const StationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [stations, setStations] = React.useState<Station[]>([]);
  const [currentStation, setCurrentStation] = React.useState<Station | null>(
    null,
  );
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch all stations
  const fetchStations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Simulate fetching data
      const response = await stationService.getStations();
      setStations(response);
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

  const fetchBottleSettingsById = async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await stationService.fetchSettingsBottleById(id);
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
    stationData: StationCreate,
  ): Promise<StationCreate> => {
    try {
      const response = await stationService.createStation(stationData);
      setStations((prev) => [...prev, response as Station]);
      return response as Station;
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
    stationData: StationUpdate,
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
          station.id === id ? { ...station, ...response } : station,
        ),
      );

      const updatedStation: StationUpdate = {
        ...stationData,
      };
      console.log("Updated station:", updatedStation);
      return updatedStation;
    } catch (error) {
      console.error("Error updating station:", error);
      throw new Error("Error updating station");
    } finally {
      setCurrentStation(null);
    }
  };

  // Delete a station
  const deleteStation = async (id: number): Promise<void> => {
    try {
      const response = await stationService.deleteStation(id);
      setStations((prev) => prev.filter((station) => station.id !== id));
      setCurrentStation(null);
      return response;
    } catch (error) {
      console.error("Error deleting station:", error);
      throw new Error("Error deleting station");
    } finally {
      setIsLoading(false);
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
    createStation,
    updateStation,
    deleteStation,
    clearError,
    fetchBottleSettingsById,
    updateStationStock,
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
