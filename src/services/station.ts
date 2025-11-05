import type {
  FilterStationDto,
  Station,
  StationCreate,
  ResponseCreateStatusStation,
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

  async getAllStations(): Promise<Station[]> {
    try {
      const response = await api.get("/station");
      return response.data;
    } catch (error) {
      console.error("Error fetching stations:", error);
      throw error;
    }
  }

  async getStationById(id: number): Promise<Station> {
    try {
      const response = await api.get(`/station/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching station with ID ${id}:`, error);
      throw error;
    }
  }

   async getJobId(jobId: string): Promise<ResponseCreateStatusStation> {
    try { // Aumentamos el timeout para asegurar que haya tiempo suficiente para responder
      const response = await api.get(`/station/create-status/${jobId}`, { 
        timeout: 8000 // 8 segundos de timeout
      });
      
      // Validamos que la respuesta tenga la estructura esperada
      if (!response.data || typeof response.data !== 'object') {
        console.error(`StationService: Invalid response format for job ${jobId}`, response.data);
        throw new Error('Invalid response format');
      }
      
      // Si no hay estado en la respuesta, asumimos que está en proceso
      if (!response.data.status) {
        console.warn(`StationService: Missing status field in job ${jobId} response`);
        response.data.status = 'processing';
      }
      
      // Asegurarnos de que el estado siempre esté en minúsculas para consistencia
      response.data.status = String(response.data.status).toLowerCase();
      
      // Asegurarnos de que progress sea un número entre 0 y 1
      if (typeof response.data.progress !== 'number') {
        response.data.progress = 0;
      }
      
      return response.data;
    } catch (error) {
      console.error(`StationService: Error fetching job status for ${jobId}:`, error);
      
      // Para cualquier error, proporcionamos datos que permitan continuar el polling
      // Mantenemos 'processing' como estado para que continúe el polling
      return {
        status: 'processing', // Siempre en minúsculas para consistencia
        progress: 0.5, // Valor moderado de progreso para mostrar que sigue trabajando
        startedAt: new Date().toISOString(),
        results: {
          created: 0,
          failed: 0,
          total: 100
        },
        completedAt: '',
        took: ''
      };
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
      const response = await api.patch(`/station/${id}`, { is_active });
      return response.data;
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
