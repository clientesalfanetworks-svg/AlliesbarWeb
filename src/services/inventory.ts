import type { createInventory } from "@/core/models/inventory";
import api from "./config/apiConfig";

class InventoryService{

    async createInventory(inventoryData: createInventory): Promise<any> {
        try {
            const response = await api.post('/inventory/create', inventoryData);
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
                throw new Error(`Error fetching inventory ${idInventory}: ${response.statusText}`);
            }
            const data = await response.data;
            return data;
        } catch (error) {
            console.error("Error fetching inventory:", error);
            throw error;
        }
    }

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

    async checkoutInventory(inventoryId: number): Promise<any> {
        try {
            const response = await api.patch(`/inventory/checkout/${inventoryId}`);
            if (response.status !== 200) {
                throw new Error(`Error checking out inventory ${inventoryId}: ${response.statusText}`);
            }
            const data = await response.data;
            return data;
        } catch (error) {
            console.error("Error checking out inventory:", error);
            throw error;
        }
    }
}

export const inventoryService = new InventoryService();