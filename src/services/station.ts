import type { Station, StationCreate } from "@/core/models/station";
import api from "./config/apiConfig";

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

    async getStations(): Promise<Station[]> {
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

    async updateStation(id: number, stationData: Station): Promise<Station> {
        try {
            const response = await api.patch(`/station/${id}`, stationData);
            return response.data;
        } catch (error) {
            console.error(`Error updating station with ID ${id}:`, error);
            throw error;
        }
    }

    async deleteStation(id: number): Promise<void> {
        try {
            await api.delete(`/station/${id}`);
        } catch (error) {
            console.error(`Error deleting station with ID ${id}:`, error);
            throw error;
        }
    }
    
}
export const stationService = new StationSrvice();