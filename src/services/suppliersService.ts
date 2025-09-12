import type {
  CreateSupplier,
  UpdateSupplier,
  FilterSupplier,
} from "@/core/models/suppliers";
import api from "./config/apiConfig";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import { paginationService } from "./paginationService";

class SuppliersService {
  async createSupplier(data: CreateSupplier): Promise<any> {
    try {
      const resp = await api.post("/suppliers", data);
      if (resp.status !== 201) {
        throw new Error(`Error creating supplier: ${resp.statusText}`);
      }
      return resp.data;
    } catch (err) {
      console.error("Error creating supplier:", err);
      throw err;
    }
  }

  async fetchSupplier(supplierId: number): Promise<any> {
    try {
      const resp = await api.get(`/suppliers/${supplierId}`);
      if (resp.status !== 200) {
        throw new Error(
          `Error fetching supplier ${supplierId}: ${resp.statusText}`
        );
      }
      return resp.data;
    } catch (err) {
      console.error("Error fetching supplier:", err);
      throw err;
    }
  }

  async updateSupplier(
    supplierId: number,
    payload: UpdateSupplier
  ): Promise<any> {
    try {
      const resp = await api.patch(`/suppliers/${supplierId}`, payload);
      if (resp.status !== 200) {
        throw new Error(
          `Error updating supplier ${supplierId}: ${resp.statusText}`
        );
      }
      return resp.data;
    } catch (err) {
      console.error("Error updating supplier:", err);
      throw err;
    }
  }

  async deleteSupplier(supplierId: number): Promise<void> {
    try {
      const resp = await api.delete(`/suppliers/${supplierId}`);
      if (resp.status !== 200 && resp.status !== 204) {
        throw new Error(
          `Error deleting supplier ${supplierId}: ${resp.statusText}`
        );
      }
    } catch (err) {
      console.error("Error deleting supplier:", err);
      throw err;
    }
  }

  async getSuppliers<T>(
    filters?: FilterSupplier & PaginationParams
  ): Promise<PaginatedResponse<T>> {
    try {
      return await paginationService.fetchPaginatedData<T>(
        "/suppliers/paginated",
        filters || {}
      );
    } catch (err) {
      console.error("Error fetching paginated suppliers:", err);
      throw err;
    }
  }
}

export const suppliersService = new SuppliersService();