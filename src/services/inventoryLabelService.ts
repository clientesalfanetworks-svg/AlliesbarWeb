import api from "./config/apiConfig";
import type { LabelInventory } from "@/core/models/labelInventory";
import type { Inventory } from "@/core/models/inventory";

// Helper to map snake_case API inventory to camelCase Inventory model
function mapInventoryFromApi(apiInv: any): Inventory {
  return {
    id: apiInv.id,
    lastUseML: apiInv.lastUseML ?? apiInv.last_use_ml ?? null,
    remainingML: apiInv.remainingML ?? apiInv.remaining_ml ?? null,
    status: apiInv.status,
    userId: apiInv.userId ?? apiInv.id_user ?? null,
    salePrice: apiInv.salePrice ?? apiInv.sale_price ?? null,
    dischargeDate: apiInv.dischargeDate ?? apiInv.discharge_date ?? '',
    dischargeTime: apiInv.dischargeTime ?? apiInv.discharge_time ?? '',
    QRCode: apiInv.QRCode ?? apiInv.qr_code ?? apiInv.QRCode ?? '',
    readingType: apiInv.readingType ?? apiInv.reading_type ?? '',
    barcode: apiInv.barcode ?? '',
    photo: apiInv.photo ?? '',
    cost: apiInv.cost ?? null,
    currentCost: apiInv.currentCost ?? apiInv.current_cost ?? null,
    stationId: apiInv.stationId ?? apiInv.id_station ?? null,
    stationName: apiInv.station?.type ?? '', // Assuming station is an object with type
    bottle: apiInv.bottle ?? null, // null si no viene
  };
}

function mapLabelInventoryFromApi(apiLabel: any): LabelInventory {
  return {
    id: apiLabel.id,
    QR: apiLabel.QR ?? apiLabel.qr ?? apiLabel.qr_code ?? '',
    inventory: mapInventoryFromApi(apiLabel.inventory),
  };
}

class InventoryLabelService {
    async getInventoryLabels() {
        try {
            const response = await api.get('/inventory-label');
            if (!response.status || response.status !== 200) {
                throw new Error('Error fetching inventory labels');
            }
            // Map all labels to camelCase
            return (response.data || []).map(mapLabelInventoryFromApi);
        } catch (error) {
            console.error('Error fetching inventory labels:', error);
            throw error;
        }
    }

    async getInventoryLabelById(id: number) {
        try {
            const response = await api.get(`/inventory-label/${id}`);
            if (!response.status || response.status !== 200) {
                throw new Error(`Error fetching inventory label with ID ${id}`);
            }
            return mapLabelInventoryFromApi(response.data);
        } catch (error) {
            console.error(`Error fetching inventory label with ID ${id}:`, error);
            throw error;
        }
    }
}
export const inventoryLabelService = new InventoryLabelService();