import api from "./config/apiConfig";

class InventoryService{
    async fetchInventoriesByBottle(bottleId: number): Promise<any> {
        try {
            const response = await api.get(`/inventory/by-tottle/${bottleId}`);
            if (response.status !== 200) {
                throw new Error(`Error fetching inventories for bottle ${bottleId}: ${response.statusText}`);
            }
            const data = await response.data;
            return data;
        } catch (error) {
            console.error("Error fetching inventories by bottle:", error);
            throw error;
        }
    }
}

export const inventoryService = new InventoryService();