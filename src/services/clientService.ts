import type { CreateClientDTO } from "@/core/models/client";
import api from "./config/apiConfig";
import type { FilterClientBottle } from "@/core/models/bottle";
import type { PaginationParams } from "./paginationService";

class Client {
    async createClient(userData: CreateClientDTO): Promise<any> {
        try {
            const response = await api.post('/clients', userData);
            return response.data;
        } catch (error) {
            console.error('Error al crear cliente:', error);
            throw error;
        }
    }

    async getClient(): Promise<any> {
        try {
            const response = await api.get('/clients');
            return response.data;
        } catch (error) {
            console.error('Error al obtener cliente:', error);
            throw error;
        }
    }

    async getClientById(id: string): Promise<any> {
        try {
            const response = await api.get(`/clients/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error al obtener cliente por ID:', error);
            throw error;
        }
    }

    async getPaginatedClients(filters?: FilterClientBottle & PaginationParams): Promise<any> {
        try {
            const response = await api.get('/clients/paginated', { params: filters });
            return response.data;
        } catch (error) {
            console.error('Error al obtener clientes paginados:', error);
            throw error;
        }
    }



    async updateClient(id: number, userData: FormData): Promise<any> {
        try {
            console.log(userData)
            const response = await api.patch(`/clients/${id}`, userData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            return response.data;
        } catch (error) {
            console.error('Error al actualizar cliente:', error);
            throw error;
        }
    }
}
export const clientService = new Client() 