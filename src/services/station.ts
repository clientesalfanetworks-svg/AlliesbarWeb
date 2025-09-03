import type {
  FilterStationDto,
  Station,
  StationCreate,
} from "@/core/models/station";
import api from "./config/apiConfig";
import {
  paginationService,
  type PaginatedResponse,
  type PaginationParams,
} from "./paginationService";

class StationSrvice {
  async createStation(stationData: StationCreate): Promise<StationCreate> {
    try {
      const response = await api.post("/station", stationData);
      return response.data;
    } catch (error) {
      console.error("Error creating station:", error);
      throw error;
    }
  }

  // async getStations(): Promise<Station[]> {
  //   try {
  //     const response = await api.get("/station");
  //     return response.data;
  //   } catch (error) {
  //     console.error("Error fetching stations:", error);
  //     throw error;
  //   }
  // }

  async getStationById(id: number): Promise<Station> {
    try {
      const response = await api.get(`/station/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching station with ID ${id}:`, error);
      throw error;
    }
  }

  async updateStation(id: number, stationData: Station): Promise<Station> {
    try {
      const response = await api.patch(`/station/${id}`, stationData);
      return response.data;
    } catch (error) {
      console.error(`Error updating station with ID ${id}:`, error);
      throw error;
    }
  }

  async changeStatus(
    id: number,
    { is_active }: { is_active: boolean }
  ): Promise<void> {
    try {
      await api.patch(`/station/${id}`, { is_active });
    } catch (error) {
      console.error(`Error deleting station with ID ${id}:`, error);
      throw error;
    }
  }

  async fetchSettingsBottleById<T>(
    id: number,
    page: number,
    limit: number
  ): Promise<any> {
    try {
      //  const response = await api.get(`/station/settings/${id}?page=${page}&limit=${limit}`);
      const filters = {
        limit,
        page,
      };
      const response = await paginationService.fetchPaginatedData<T>(
        `/station/settings/${id}`,
        filters
      );

      return response;
    } catch (error) {
      console.error("Error fetching settings bottles by station: ", id);
      throw error;
    }
  }

  async updateSettingsStation(id: number, data: any): Promise<any> {
    try {
      const response = await api.patch(`/station/settings/${id}`, data);
      return response;
    } catch (error) {
      console.error(`Error to update settings of bottles in a station`);
      throw error;
    }
  }

  async getStations<T>(
    filters?: FilterStationDto & PaginationParams
  ): Promise<PaginatedResponse<T>> {
    try {
      return await paginationService.fetchPaginatedData<T>(
        "/station/paginated",
        filters || {}
      );
    } catch (error) {
      console.error("Error fetching paginated inventories:", error);
      throw error;
    }
  }
}
export const stationService = new StationSrvice();
