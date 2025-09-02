import api from "./config/apiConfig";
import type { FilterClientBottle } from "@/core/models/bottle";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import { paginationService } from "./paginationService";

class BottleeClientService {
    async getLookupUpc(upc: string): Promise<any> {
        try {
            const response = await api.post(`/client-bottle/lookup-upc/`, { upc });
            return await response.data;
        } catch (error) {
            console.error(`Error fetching bottle with UPC ${upc}:`, error);
            throw error;
        }
    }

    async getBottles(): Promise<any> {
        try {
            const response = await api.get("/client-bottle");
            if (!response.status || response.status !== 200) {
                throw new Error("Error fetching bottles");
            }
            return await response.data;
        } catch (error) {
            console.error("Error fetching bottles:", error);
            throw error;
        }
    }

    // paginado: GET /client-bottle/paginated
    async getPaginatedBottles(
        filters?: FilterClientBottle & PaginationParams
    ): Promise<PaginatedResponse<any>> {
        try {
            return await paginationService.fetchPaginatedData(
                "/client-bottle/paginated",
                filters || {}
            );
        } catch (error) {
            console.error("Error fetching paginated bottles:", error);
            throw error;
        }
    }

    async updateBottle(id: number, payload: Record<string, any>): Promise<any> {
        try {
            const response = await api.patch(`/client-bottle/${id}`, payload, {
                headers: { "Content-Type": "application/json" },
            });
            if (!response.status || !(response.status >= 200 && response.status < 300)) {
                throw new Error(`Error updating bottle id=${id}`);
            }
            return await response.data;
        } catch (error) {
            console.error(`Error updating bottle id=${id}:`, error);
            throw error;
        }
    }

    async getOneBottleClient(id: number): Promise<any> {
        try {
            const response = await api.get(`/client-bottle/${id}`);
            if (!response.status || response.status !== 200) {
                throw new Error("Error fetching bottle");
            }
            return await response.data;
        } catch (error) {
            console.error("Error fetching bottle:", error);
            throw error;
        }
    }

    async synchronizeBottles(): Promise<any> {
        try {
            const response = await api.post("/client-bottle/sync");
            if (
                !response.status ||
                !(response.status >= 200 && response.status < 300)
            ) {
                throw new Error("Error synchronizing bottles");
            }
            return await response.data;
        } catch (error) {
            console.error("Error synchronizing bottles+++:", error);
            throw error;
        }
    }
    async getSyncStatus(jobId: string): Promise<any> {
        try {
            const response = await api.get(`/client-bottle/sync-status/${encodeURIComponent(jobId)}`);
            if (!response.status || !(response.status >= 200 && response.status < 300)) {
                throw new Error(`Error fetching sync status for ${jobId}`);
            }
            return response.data;
        } catch (error) {
            console.error(`Error fetching sync status for ${jobId}:`, error);
            throw error;
        }
    }
}
export const bottleClientService = new BottleeClientService();