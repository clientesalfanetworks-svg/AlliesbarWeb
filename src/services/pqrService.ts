import type { pqrCreate, pqrUpdate } from "@/core/models/pqr";
import api from "./config/apiConfig";

class PqrService {

    async createPqr(data: pqrCreate): Promise<any> {
        try {
            const response = await api.post('/pqr', data);
            return response.data;
        } catch (error) {
            console.error('Error creating PQR:', error);
            throw error;
        }
    }

    async updatePqr(id: number, data: pqrUpdate): Promise<any> {
        try {
            const response = await api.put(`/pqr/${id}`, data);
            return response.data;
        } catch (error) {
            console.error(`Error updating PQR with ID ${id}:`, error);
            throw error;
        }
    }

    async deletePqr(id: number): Promise<void> {
        try {
            const response = await api.delete(`/pqr/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error deleting PQR with ID ${id}:`, error);
            throw error;
        }
    }

    async getPqrById(id: number): Promise<any> {
        try {
            const response = await api.get(`/pqr/${id}`);
            return response.data;
        }
        catch (error) {
            console.error(`Error fetching PQR with ID ${id}:`, error);
            throw error;
        }
    }

    async getPqrData(): Promise<any> {
        try {
            const response = await api.get('/pqr');
            return response.data;
        } catch (error) {
            console.error('Error fetching PQR data:', error);
            throw error;
        }
    }
}
export default PqrService;