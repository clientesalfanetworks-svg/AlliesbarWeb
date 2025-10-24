import type { CreateSupplies, FilterSupplies } from "@/core/models/supplies";
import api from "./config/apiConfig";
import { paginationService, type PaginatedResponse, type PaginationParams } from "./paginationService";

class SupplieService {
    async createSupplie(data: CreateSupplies): Promise<any> {
        try {
            const response = await api.post("/supplies", data);
            if (response.status !== 201) {
                throw new Error(`Error creating supplies: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error creating supplies:", error);
            throw error;
        }
    }

    async getSupplies<T>(
        filters?: FilterSupplies & PaginationParams
    ): Promise<PaginatedResponse<T>> {
        try {
            return await paginationService.fetchPaginatedData<T>(
                "/supplies/paginated",
                filters || {}
            );
        } catch (err) {
            console.error("Error fetching paginated suppliers:", err);
            throw err;
        }
    }

    async fetchSupplie(supplieId: number): Promise<any> {
        try {
            const response = await api.get(`/supplies/${supplieId}`);
            if (response.status !== 200) {
                throw new Error(`Error fetching supplies ${supplieId}: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error fetching supplies:", error);
            throw error;
        }
    }

    async updateSupplie(supplieId: number, payload: Partial<CreateSupplies>): Promise<any> {
        try {
            const response = await api.patch(`/supplies/${supplieId}`, payload);
            if (response.status !== 200) {
                throw new Error(`Error updating supplies ${supplieId}: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error updating supplies:", error);
            throw error;
        }
    }

    async deleteSupplie(supplieId: number): Promise<void> {
        try {
            const response = await api.delete(`/supplies/${supplieId}`);
            if (response.status !== 200 && response.status !== 204) {
                throw new Error(`Error deleting supplies ${supplieId}: ${response.statusText}`);
            }
        } catch (error) {
            console.error("Error deleting supplies:", error);
            throw error;
        }
    }
}
export const supplieService = new SupplieService();