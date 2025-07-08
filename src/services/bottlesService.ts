import type { Bottle } from "@/core/models/bottle";
import api from "./config/apiConfig";

class BottlesService {
    async getBottles(): Promise<any> {
        try {
            const response = await api.get('/client-bottle');
            if (!response.status || response.status !== 200) {
                throw new Error('Error fetching bottles');
            }
            console.log('Bottles fetched successfully:', response.data);
            return await response.data;
        } catch (error) {
            console.error('Error fetching bottles:', error);
            throw error;
        }
    }

    async createBottle(bottleData: Omit<Bottle, "id">): Promise<Bottle> {
        try {
            const response = await api.post('/client-bottle', bottleData);
            if (!response.status || response.status !== 201) {
                throw new Error('Error creating bottle');
            }
            console.log('Bottle created successfully:', response.data);
            return await response.data;
        } catch (error) {
            console.error('Error creating bottle:', error);
            throw error;
        }
    }

    async  synchronizeBottles(): Promise<any>{
        try {
            const response = await api.post('/client-bottle/sync');
            if (!response.status || !(response.status >= 200 && response.status < 300)) {
                
                throw new Error('Error synchronizing bottles');
            }
            return await response.data;
        } catch (error) {
            console.error('Error synchronizing bottles+++:', error);
            throw error;
        }
    }
}

export const bottlesService = new BottlesService();