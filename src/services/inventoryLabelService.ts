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
    sale_price: apiInv.salePrice ?? apiInv.sale_price ?? null,
    discharge_date: apiInv.dischargeDate ?? apiInv.discharge_date ?? '',
    discharge_time: apiInv.dischargeTime ?? apiInv.discharge_time ?? '',
    QRCode: apiInv.QRCode ?? apiInv.qr_code ?? apiInv.QRCode ?? '',
    reading_type: apiInv.readingType ?? apiInv.reading_type ?? '',
    barcode: apiInv.barcode ?? '',
    photo: apiInv.photo ?? '',
    cost: apiInv.cost ?? null,
    current_cost: apiInv.currentCost ?? apiInv.current_cost ?? null,
    id_station: apiInv.stationId ?? apiInv.id_station ?? null,
    station: apiInv.station ?? null, // Assuming station is an object with type
    bottle: apiInv.bottle ?? null, // null si no viene
    user: apiInv.user ?? null, // Assuming user is an object with id, name, email
    supplier: apiInv.supplier ?? null, // Adding the required supplier property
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