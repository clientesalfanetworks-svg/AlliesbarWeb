import type {
  createInventory,
  FilterInventoryDto,
} from "@/core/models/inventory";
import api from "./config/apiConfig";
import type { checkinData } from "@/context/InventoryContext";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import { paginationService } from "./paginationService";

/**
 * Get current date and time in ISO 8601 format with local timezone
 * Example: 2026-01-14T15:30:00-05:00
 */
const getCurrentDateTime = (): string => {
  const now = new Date();
  const offset = -now.getTimezoneOffset(); // Get offset in minutes
  const offsetHours = Math.floor(Math.abs(offset) / 60);
  const offsetMinutes = Math.abs(offset) % 60;
  const offsetSign = offset >= 0 ? '+' : '-';
  
  // Format date components
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  // Build ISO 8601 string with timezone offset
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${offsetSign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(2, '0')}`;
};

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
          stationId,
          actionDateTime: getCurrentDateTime()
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
      formData.append("actionDateTime", getCurrentDateTime());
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
      const response = await api.patch(`/inventory/courtesy/${inventoryId}`, {
        actionDateTime: getCurrentDateTime()
      });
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
      const response = await api.patch(`/inventory/abandoned/${inventoryId}`, {
        actionDateTime: getCurrentDateTime()
      });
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
