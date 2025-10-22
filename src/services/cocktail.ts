import type { CreateCocktail, FilterCocktail, UpdateCocktail } from "@/core/models/cocktail";
import api from "./config/apiConfig";
import { paginationService, type PaginatedResponse, type PaginationParams } from "./paginationService";

class CocktailService {

    async createCocktail(payload: CreateCocktail): Promise<any> {
        try {
            const response = await api.post("/cocktail-menu", payload, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            if (response.status !== 201) {
                throw new Error(`Error creating cocktail: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error creating cocktail:", error);
            throw error;
        }
    }

    async getCocktail<T>(
        filters?: FilterCocktail & PaginationParams
    ): Promise<PaginatedResponse<T>> {
        try {
            return await paginationService.fetchPaginatedData<T>(
                "/cocktail-menu/paginated",
                filters || {}
            );
        } catch (err) {
            console.error("Error fetching paginated suppliers:", err);
            throw err;
        }
    }

    async fetchCocktailId(cocktailId: number): Promise<any> {
        try {
            const response = await api.get(`/cocktail-menu/id/${cocktailId}`);
            if (response.status !== 200) {
                throw new Error(`Error fetching cocktail by id ${cocktailId}: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error fetching cocktail by id:", error);
            throw error;
        }
    }

    async updateCocktail(cocktailId: number, payload: Partial<UpdateCocktail>): Promise<any> {
        try {
            const response = await api.patch(`/cocktail-menu/${cocktailId}`, payload, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            if (response.status !== 200) {
                throw new Error(`Error updating cocktail ${cocktailId}: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error updating cocktail:", error);
            throw error;
        }
    }

    async deleteCocktail(cocktailId: number): Promise<void> {
        try {
            const response = await api.delete(`/cocktail-menu/${cocktailId}`);
            if (response.status !== 201 && response.status !== 200) {
                throw new Error(`Error deleting cocktail ${cocktailId}: ${response.statusText}`);
            }
        } catch (error) {
            console.error("Error deleting cocktail:", error);
            throw error;
        }
    }
}
export const cocktailService = new CocktailService();