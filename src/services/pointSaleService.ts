import type { CreatePointSaleDTO, FilterPointSalesDto, UpdatePointSaleDTO } from "@/core/models/point-sale";
import api from "./config/apiConfig";
import { paginationService, type PaginatedResponse, type PaginationParams } from "./paginationService";

class PointSaleService {
    async createPointSale(payload: CreatePointSaleDTO): Promise<any> {
        try {
            const response = await api.post("/point-sale", payload);
            if (response.status !== 201) {
                throw new Error(`Error creating cocktail: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error creating cocktail:", error);
            throw error;
        }
    }


    async getPointSale<T>(
        filters?: FilterPointSalesDto & PaginationParams
    ): Promise<PaginatedResponse<T>> {
        try {
            return await paginationService.fetchPaginatedData<T>(
                "/point-sale/paginated",
                filters || {}
            );
        } catch (err) {
            console.error("Error fetching paginated suppliers:", err);
            throw err;
        }
    }

    async fetchPointSaleId(pointSaleId: number): Promise<any> {
        try {
            const response = await api.get(`/point-sale/${pointSaleId}`);
            if (response.status !== 200) {
                throw new Error(`Error fetching cocktail by id ${pointSaleId}: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error fetching cocktail by id:", error);
            throw error;
        }
    }

    async updatePointSale(pointSaleId: number, payload: Partial<UpdatePointSaleDTO>): Promise<any> {
        try {
            const response = await api.patch(`/point-sale/${pointSaleId}`, payload);
            if (response.status !== 200) {
                throw new Error(`Error updating cocktail ${pointSaleId}: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error updating cocktail:", error);
            throw error;
        }
    }

    async deletePointSale(pointSaleId: number): Promise<void> {
        try {
            const response = await api.delete(`/point-sale/${pointSaleId}`);
            if (response.status !== 201 && response.status !== 200) {
                throw new Error(`Error deleting cocktail ${pointSaleId}: ${response.statusText}`);
            }
        } catch (error) {
            console.error("Error deleting cocktail:", error);
            throw error;
        }
    }
}
export default PointSaleService;