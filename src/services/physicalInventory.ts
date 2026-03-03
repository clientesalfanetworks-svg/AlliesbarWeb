import api from "./config/apiConfig";
import type {
  PhysicalInventory,
  CreatePhysicalInventoryDto,
  UpdatePhysicalInventoryDto,
  FilterPhysicalInventory,
  PaginatedPhysicalInventoryResponse,
} from "@/core/models/physicalInventory";

/**
 * Service for managing PhysicalInventory operations
 */
class PhysicalInventoryService {
  /**
   * Create a new physical inventory record
   * @param payload - Data for creating the physical inventory
   * @returns Created PhysicalInventory object
   */
  async create(payload: CreatePhysicalInventoryDto): Promise<PhysicalInventory> {
    try {
      const response = await api.post("/physical-inventory", payload);
      if (response.status !== 201 && response.status !== 200) {
        throw new Error(`Error creating physical inventory: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error creating physical inventory:", error);
      throw error;
    }
  }

  /**
   * Update an existing physical inventory record
   * @param id - ID of the physical inventory to update
   * @param payload - Data to update
   * @returns Updated PhysicalInventory object
   */
  async update(
    id: number,
    payload: UpdatePhysicalInventoryDto
  ): Promise<PhysicalInventory> {
    try {
      const response = await api.patch(`/physical-inventory/${id}`, payload);
      if (response.status !== 200) {
        throw new Error(`Error updating physical inventory: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error updating physical inventory:", error);
      throw error;
    }
  }

  /**
   * Get a physical inventory record by ID
   * @param id - ID of the physical inventory
   * @returns PhysicalInventory object with related bottle and user
   */
  async getById(id: number): Promise<PhysicalInventory> {
    try {
      const response = await api.get(`/physical-inventory/${id}`);
      if (response.status !== 200) {
        throw new Error(`Error fetching physical inventory: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error fetching physical inventory:", error);
      throw error;
    }
  }

  /**
   * Get list of physical inventory records with optional filters
   * @param filters - Optional filters for the query
   * @returns Array of PhysicalInventory objects
   */
  async list(filters?: FilterPhysicalInventory): Promise<PhysicalInventory[]> {
    try {
      const response = await api.get("/physical-inventory", { params: filters });
      if (response.status !== 200) {
        throw new Error(`Error fetching physical inventories: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error fetching physical inventories:", error);
      throw error;
    }
  }

  /**
   * Get paginated list of physical inventory records
   * @param filters - Optional filters including pagination params (page, limit)
   * @returns Paginated response with data, total, page, and limit
   */
  async paginated(
    filters?: FilterPhysicalInventory
  ): Promise<PaginatedPhysicalInventoryResponse> {
    try {
      const response = await api.get("/physical-inventory/paginated", {
        params: filters,
      });
      if (response.status !== 200) {
        throw new Error(
          `Error fetching paginated physical inventories: ${response.statusText}`
        );
      }
      
      // Map backend response format to frontend expected format
      // Backend returns: { items: [], pagination: { totalItems, currentPage, itemsPerPage, totalQuantity, totalCost, ... } }
      // Frontend expects: { data: [], total: number, page: number, limit: number, totalQuantity, totalCost }
      const backendData = response.data;
      
      const mappedResponse: PaginatedPhysicalInventoryResponse = {
        data: backendData.items || backendData.data || [],
        total: backendData.pagination?.totalItems || backendData.total || 0,
        page: backendData.pagination?.currentPage || backendData.page || 1,
        limit: backendData.pagination?.itemsPerPage || backendData.limit || 10,
        totalQuantity: backendData.pagination?.totalQuantity || 0,
        totalCost: backendData.pagination?.totalCost || 0,
      };
      
      return mappedResponse;
    } catch (error) {
      console.error("Error fetching paginated physical inventories:", error);
      throw error;
    }
  }

  /**
   * Delete a physical inventory record
   * @param id - ID of the physical inventory to delete
   * @returns Success response or deleted object
   */
  async remove(id: number): Promise<{ success: boolean } | PhysicalInventory> {
    try {
      const response = await api.delete(`/physical-inventory/${id}`);
      if (response.status !== 200) {
        throw new Error(`Error deleting physical inventory: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error deleting physical inventory:", error);
      throw error;
    }
  }

  /**
   * Update only the header of a physical inventory (name, date, time, is_baseline, id_station)
   * @param id - ID of the physical inventory
   * @param payload - Header data to update
   * @returns Updated PhysicalInventory object
   */
  async updateHeader(
    id: number,
    payload: {
      name?: string;
      date?: string;
      time?: string;
      is_baseline?: boolean;
      id_station?: number;
    }
  ): Promise<PhysicalInventory> {
    try {
      const response = await api.patch(`/physical-inventory/${id}/header`, payload);
      if (response.status !== 200) {
        throw new Error(`Error updating physical inventory header: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error updating physical inventory header:", error);
      throw error;
    }
  }

  /**
   * Add a bottle to a physical inventory
   * @param id - ID of the physical inventory
   * @param payload - Bottle data (id_bottle, quantity, cost)
   * @returns Created detail object
   */
  async addBottle(
    id: number,
    payload: {
      id_bottle: number;
      quantity: number;
      cost?: number;
    }
  ): Promise<any> {
    try {
      const response = await api.post(`/physical-inventory/${id}/bottles`, payload);
      if (response.status !== 201 && response.status !== 200) {
        throw new Error(`Error adding bottle to inventory: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error adding bottle to inventory:", error);
      throw error;
    }
  }

  /**
   * Update a detail item (quantity or cost)
   * @param detailId - ID of the detail to update
   * @param payload - Data to update (quantity, cost)
   * @returns Updated detail object
   */
  async updateDetail(
    detailId: number,
    payload: {
      quantity?: number;
      cost?: number;
    }
  ): Promise<any> {
    try {
      const response = await api.patch(`/physical-inventory/details/${detailId}`, payload);
      if (response.status !== 200) {
        throw new Error(`Error updating detail: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error updating detail:", error);
      throw error;
    }
  }

  /**
   * Delete a detail item from inventory
   * @param detailId - ID of the detail to delete
   * @returns Success response
   */
  async removeDetail(detailId: number): Promise<any> {
    try {
      const response = await api.delete(`/physical-inventory/details/${detailId}`);
      if (response.status !== 200) {
        throw new Error(`Error deleting detail: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error("Error deleting detail:", error);
      throw error;
    }
  }
}

export const physicalInventoryService = new PhysicalInventoryService();
