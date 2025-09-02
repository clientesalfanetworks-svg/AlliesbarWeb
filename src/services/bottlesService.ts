import type { Bottle, ImportStatus } from "@/core/models/bottle";
import type { FilterClientBottle } from "@/core/models/bottle";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import type { UpdateBottlePayload } from "@/core/models/bottle";
import api from "./config/apiConfig";
import { paginationService } from "./paginationService";

class BottlesService {
  async getCatalogBottles(): Promise<any> {
    try {
      const response = await api.get("/bottle");
      if (!response.status || response.status !== 200) {
        throw new Error("Error fetching catalog bottles");
      }
      return await response.data;
    } catch (error) {
      console.error("Error fetching catalog bottles:", error);
      throw error;
    }
  }

  async createBottle(bottleData: Omit<Bottle, "id">): Promise<Bottle> {
    try {
      // Crear FormData
      const formData = new FormData();

      // Añadir todos los campos al FormData
      formData.append("name", bottleData.name || "");
      formData.append("brand", bottleData.brand || "");
      formData.append("type", bottleData.type || "");
      formData.append("category", bottleData.category || "");
      formData.append("color", bottleData.color || "");
      formData.append("milliliters", bottleData.milliliters?.toString() || "0");
      formData.append("height", bottleData.height?.toString() || "0");
      formData.append("countryOfOrigin", bottleData.countryOfOrigin || "");
      formData.append("manufacture", bottleData.manufacture || "");
      formData.append("cost", bottleData.cost?.toString() || "0");
      formData.append("retailPrice", bottleData.retailPrice?.toString() || "0");
      formData.append("container", bottleData.container || "");

      // Campos opcionales
      if (bottleData.barcode) formData.append("barcode", bottleData.barcode);
      if (bottleData.QRCode) formData.append("QRCode", bottleData.QRCode);
      if (bottleData.productionDate)
        formData.append("productionDate", bottleData.productionDate);

      // Manejar la foto
      if (bottleData.photo) {
        formData.append("photo", bottleData.photo);
      }

      const response = await api.post("/bottle", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (!response.status || response.status !== 201) {
        throw new Error("Error creating bottle");
      }
      return await response.data;
    } catch (error) {
      console.error("Error creating bottle:", error);
      throw error;
    }
  }

  /**
   * Imports bottles from a CSV file
   * @param file The CSV file to import
   * @returns Response with import results
   */
  async importBottlesFromCsv(file: File): Promise<{
    success: boolean;
    importId?: string;
    totalProcessed?: number;
    successCount?: number;
    errorCount?: number;
    errors?: Array<{ row: number; error: string }>;
    message?: string;
  }> {
    try {
      // Create FormData to send the file
      const formData = new FormData();
      formData.append('file', file);

      // Make the API request
      const response = await api.post("/bottle/import-csv", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      
      // Accept any 2xx status as success
      if (!response || !(response.status >= 200 && response.status < 300)) {
        throw new Error(response?.data?.message || "Error importing bottles from CSV");
      }

      // Extract importId from response - critical for monitoring
      const importId = response.data?.importId || response.data?.id || response.data?.import?.id;

      return {
        success: true,
        importId, // Make sure importId is included in the response
        ...response.data,
      };
    } catch (error: any) {
      console.error("Error importing bottles from CSV:", error);

      // Return structured error response
      return {
        success: false,
        message: error.response?.data?.message || error.message || "Failed to import CSV file",
        errorCount: error.response?.data?.errorCount || 0,
        errors: error.response?.data?.errors || []
      };
    }
  }

  async getPaginatedBottles(
    filters?: FilterClientBottle & PaginationParams
  ): Promise<PaginatedResponse<any>> {
    try {
      return await paginationService.fetchPaginatedData("/bottle/paginated", filters || {});
    } catch (error) {
      console.error("Error fetching paginated bottles:", error);
      throw error;
    }
  }

  /**
   * Updates a bottle by ID
   * @param id Bottle ID
   * @param data UpdateBottlePayload (campos pueden ser nulos)
   * @returns Updated bottle
   */
  async updateBottle(id: number, data: UpdateBottlePayload): Promise<any> {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      // Si hay foto tipo archivo, puedes manejarlo así:
      if (data.photo && typeof data.photo === "object" && "name" in data.photo && "size" in data.photo) {
        formData.set("photo", data.photo as File);
      }
      const response = await api.patch(`/bottle/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data;
    } catch (error) {
      console.error("Error updating bottle:", error);
      throw error;
    }
  }

  /**
   * Check the status of a CSV import process
   * @param importId The ID of the import process
   */
  async getImportStatus(importId: string): Promise<ImportStatus> {
    try {
      const response = await api.get(`/bottle/import-status/${encodeURIComponent(importId)}`);
      if (!response || response.status !== 200) {
        throw new Error("Error fetching import status");
      }
      return response.data as ImportStatus;
    } catch (error) {
      console.error("Error fetching import status:", error);
      throw error;
    }
  }
}

export const bottlesService = new BottlesService();