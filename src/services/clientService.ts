import type { CreateClientDTO } from "@/core/models/client";
import api from "./config/apiConfig";
import type { FilterClientBottle } from "@/core/models/bottle";
import type { PaginationParams } from "./paginationService";

class Client {
    async createClient(userData: CreateClientDTO): Promise<any> {
        try {
            const response = await api.post('/clients', userData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            if (response.status >= 400) {
                throw response.data;
            }
            return response.data;
        } catch (error: any) {
            throw error?.response?.data || error;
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
            const response = await api.patch(`/clients/${id}`, userData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            return response.data;
        } catch (error) {
            console.error('Error al actualizar cliente:', error);
            throw error;
        }
    }

    async updateClientLogo(id: number, logoFile: File): Promise<any> {
        try {
            const formData = new FormData();
            formData.append('logo', logoFile);

            const response = await api.patch(`/clients/${id}/logo`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            return response.data;
        } catch (error) {
            console.error('Error al actualizar logo del cliente:', error);
            throw error;
        }
    }
}
export const clientService = new Client() 