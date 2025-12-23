import type {
  createInventory,
  FilterInventoryDto,
} from "@/core/models/inventory";
import api from "./config/apiConfig";
import type { checkinData } from "@/context/InventoryContext";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import { paginationService } from "./paginationService";

class InventoryService {
  async createInventory(inventoryData: createInventory): Promise<any> {
    try {
      const response = await api.post("/inventory/create", inventoryData);
      if (response.status !== 201) {
        throw new Error(`Error creating inventory: ${response.statusText}`);
      }
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Error creating inventory:", error);
      throw error;
    }
  }

  async fetchInventory(idInventory: number): Promise<any> {
    try {
      const response = await api.get(`/inventory/${idInventory}`);
      if (response.status !== 200) {
        throw new Error(
          `Error fetching inventory ${idInventory}: ${response.statusText}`,
        );
      }
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Error fetching inventory:", error);
      throw error;
    }
  }

  async fetchInventoriesByBottle(bottleId: number, latestOnly?: boolean): Promise<any> {
    try {
      // Construir URL con query param si se provee latestOnly
      const url = `/inventory/by-tottle/${bottleId}${typeof latestOnly !== "undefined" ? `?latestOnly=${encodeURIComponent(String(latestOnly))}` : ""}`;
      const response = await api.get(url);
      if (response.status !== 200) {
        throw new Error(
          `Error fetching inventories for bottle ${bottleId}: ${response.statusText}`,
        );
      }
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Error fetching inventories by bottle:", error);
      throw error;
    }
  }

  async fetchInventoryActions(inventoryId: number): Promise<any> {
    try {
      const response = await api.get(`/inventory/actions/${inventoryId}`);
      if (response.status !== 200) {
        throw new Error(
          `Error fetching action of inventory ${inventoryId}: ${response.statusText}`,
        );
      }
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Error fetching inventories by bottle:", error);
      throw error;
    }
  }

  async fetchInventoryDashboard(): Promise<any> {
    try {
      const response = await api.get(`/inventory/dashboard`);
      if (response.status !== 200) {
        throw new Error(
          `Error fetching dashboard`,
        );
      }
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Error fetching inventories by bottle:", error);
      throw error;
    }
  }

  async checkoutInventory(inventoryId: number, stationId: number): Promise<any> {
    try {
      const response = await api.patch(`/inventory/checkout/${inventoryId}`,
        {
          stationId
        }
      );
      if (response.status !== 200) {
        throw new Error(
          `Error checking out inventory ${inventoryId}: ${response.statusText}`,
        );
      }
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Error checking out inventory:", error);
      throw error;
    }
  }

  async checkinInventory(inventoryId: number, data: checkinData): Promise<any> {
    try {
      const response = await api.patch(`/inventory/read/${inventoryId}`, data);
      if (response.status !== 200) {
        throw new Error(
          `Error checking in inventory ${inventoryId}: ${response.statusText}`,
        );
      }
      const updatedInventory = await response.data;
      return updatedInventory;
    } catch (error) {
      console.error("Error checking in inventory:", error);
      throw error;
    }
  }

  async brokenInventory(
    inventoryId: number,
    photoFile: File | null,
  ): Promise<void> {
    try {
      const formData = new FormData();
      formData.append("photo", photoFile as Blob);
      const response = await api.patch(
        `/inventory/broken/${inventoryId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      if (response.status !== 200) {
        throw new Error(
          `Error marking inventory ${inventoryId} as broken: ${response.statusText}`,
        );
      }
    } catch (error) {
      console.error("Error marking inventory as broken:", error);
      throw error;
    }
  }

  async courtesyInventory(inventoryId: number): Promise<void> {
    try {
      const response = await api.patch(`/inventory/courtesy/${inventoryId}`);
      if (response.status !== 200) {
        throw new Error(
          `Error marking inventory ${inventoryId} as courtesy: ${response.statusText}`,
        );
      }
    } catch (error) {
      console.error("Error marking inventory as courtesy:", error);
    }
  }

  async getInventories<T>(
    filters?: FilterInventoryDto & PaginationParams,
  ): Promise<PaginatedResponse<T>> {
    try {
      return await paginationService.fetchPaginatedData<T>(
        "/inventory/paginated",
        filters || {},
      );
    } catch (error) {
      console.error("Error fetching paginated inventories:", error);
      throw error;
    }
  }

  async restoreInventory(inventoryId: number, data: any): Promise<void> {
    try {
      const response = await api.patch(`/inventory/restore/${inventoryId}`, data);
      if (response.status !== 200) {
        throw new Error(
          `Error restoring inventory ${inventoryId}: ${response.statusText}`,
        );
      }
    } catch (error) {
      console.error("Error restoring inventory:", error);
      throw error;
    }
  }

  async abandonedInventory(inventoryId: number): Promise<void> {
    try {
      const response = await api.patch(`/inventory/abandoned/${inventoryId}`);
      if (response.status !== 200) {
        throw new Error(
          `Error marking inventory ${inventoryId} as deleted: ${response.statusText}`,
        );
      }
    } catch (error) {
      console.error("Error marking inventory as deleted:", error);
      throw error;
    }
  }
}

export const inventoryService = new InventoryService();
