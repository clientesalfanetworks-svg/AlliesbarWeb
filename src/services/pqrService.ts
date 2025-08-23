import type { PaginatedPqrQuery, pqrCreate, pqrUpdate } from "@/core/models/pqr";
import api from "./config/apiConfig";
import { paginationService, type PaginatedResponse, type PaginationParams } from "./paginationService";

class PqrService {

    async createPqr(data: pqrCreate): Promise<any> {
        try {
            const response = await api.post('/pqr', data);
            return response.data;
        } catch (error) {
            console.error('Error creating registration request:', error);
            throw error;
        }
    }

    async updatePqr(id: number, data: pqrUpdate): Promise<any> {
        try {
            const response = await api.patch(`/pqr/${id}`, data);
            return response.data;
        } catch (error) {
            console.error(`Error updating registration request with ID ${id}:`, error);
            throw error;
        }
    }

    async deletePqr(id: number): Promise<void> {
        try {
            const response = await api.delete(`/pqr/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error deleting registration request with ID ${id}:`, error);
            throw error;
        }
    }

    async getPqrById(id: number): Promise<any> {
        try {
            const response = await api.get(`/pqr/${id}`);
            return response.data;
        }
        catch (error) {
            console.error(`Error fetching registration request with ID ${id}:`, error);
            throw error;
        }
    }

    async getPqrData(): Promise<any> {
        try {
            const response = await api.get('/pqr');
            return response.data;
        } catch (error) {
            console.error('Error fetching registration request data:', error);
            throw error;
        }
    }

    async getPaginatedPqrs<T>(
        filters?: PaginatedPqrQuery & PaginationParams
    ): Promise<PaginatedResponse<T>> {
        try {
            return await paginationService.fetchPaginatedData<T>(
                "/pqr/paginate",
                filters || {}
            );
        } catch (error) {
            console.error("Error fetching paginated registration request:", error);
            throw error;
        }
    }
}
export default PqrService;