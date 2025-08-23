import api from "./config/apiConfig";
import { paginationService, type PaginatedResponse } from "./paginationService";

class RoleService {
    async fetchRoles(): Promise<any> {
        try {
            const response = await api.get(`/roles`);
            return await response.data;
        } catch (error) {
            console.error(`Error fetching roles:`, error);
            throw error;
        }
    }

    async fetchPermissions(): Promise<any> {
        try {
            const response = await api.get(`/roles/permissions`);
            return await response.data;
        } catch (error) {
            console.error(`Error fetching permissions:`, error);
            throw error;
        }
    }

    async createRole(data: any): Promise<any> {
        try {
            const response = await api.post(`/roles`, data);
            return await response.data;
        } catch (error) {
            console.error(`Error creating role:`, error);
            throw error;
        }
    }

    async updateRole(id: number, data: any): Promise<any> {
        try {
            const response = await api.patch(`/roles/${id}`, data);
            return await response.data;
        } catch (error) {
            console.error(`Error updating role:`, error);
            throw error;
        }
    }

    async getPaginateRoles<T>(
        filters?: any
    ): Promise<PaginatedResponse<T>> {
        try {
            return await paginationService.fetchPaginatedData<T>(
                "/roles/paginated",
                filters || {},
            );
        } catch (error) {
            console.error("Error fetching paginated roles:", error);
            throw error;
        }
    }
}
export const roleService = new RoleService();
