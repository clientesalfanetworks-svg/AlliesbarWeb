import type { createInventory, FilterInventoryDto } from "@/core/models/inventory";
import api from "./config/apiConfig";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import { paginationService } from "./paginationService";

class InventoryService {

    async createInventory(inventoryData: createInventory): Promise<any> {
        try {
            const response = await api.post('/inventory/create', inventoryData);
            if (response.status !== 201) {
                throw new Error(`Error creating inventory: ${response.statusText}`);
            }
            const data = await response.data;
            return data;
        } catch (error) {
            console.error("Error creating inventory:", error);
            throw error;
        }
    }
    async fetchInventoriesByBottle(bottleId: number): Promise<any> {
        try {
            const response = await api.get(`/inventory/by-tottle/${bottleId}`);
            if (response.status !== 200) {
                throw new Error(`Error fetching inventories for bottle ${bottleId}: ${response.statusText}`);
            }
            const data = await response.data;
            return data;
        } catch (error) {
            console.error("Error fetching inventories by bottle:", error);
            throw error;
        }
    }

    async getInventories<T>(filters?: FilterInventoryDto & PaginationParams): Promise<PaginatedResponse<T>> {
        try {
            return await paginationService.fetchPaginatedData<T>('/inventory/paginated', filters || {});
        } catch (error) {
            console.error("Error fetching paginated inventories:", error);
            throw error;
        }
    }
}

export const inventoryService = new InventoryService();