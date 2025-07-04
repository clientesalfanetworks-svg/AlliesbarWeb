import api from "./config/axiosConfig";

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
}

export const bottlesService = new BottlesService();