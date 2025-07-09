import api from "./config/apiConfig";

class BottlesLabelService {
    async getBottles(): Promise<any> {
        try {
            const response = await api.get('/client-label-bottle');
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

    async getBottleById(id: number): Promise<any> {
        try {
            const response = await api.get(`/client-label-bottle/${id}`);
            if (!response.status || response.status !== 200) {
                throw new Error(`Error fetching bottle with ID ${id}`);
            }
            console.log(`Bottle with ID ${id} fetched successfully:`, response.data);
            return await response.data;
        } catch (error) {
            console.error(`Error fetching bottle with ID ${id}:`, error);
            throw error;
        }
    }   
}

export const bottlesService = new BottlesLabelService();