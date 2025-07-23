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

    async getOneBottleClient(id: number):Promise<any> {
        try {
            const response = await api.get(`/client-bottle/${id}`);
            if (!response.status || response.status !== 200) {
                throw new Error('Error fetching bottle');
            }
            console.log('Bottle fetched successfully:', response.data);
            return await response.data;
        } catch (error) {
            console.error('Error fetching bottle:', error);
            throw error;
        }
    }

    async getCatalogBottles(): Promise<any> {
        try {
            const response = await api.get('/bottle');
            if (!response.status || response.status !== 200) {
                throw new Error('Error fetching catalog bottles');
            }
            console.log('Catalog bottles fetched successfully:', response.data);
            return await response.data;
        } catch (error) {
            console.error('Error fetching catalog bottles:', error);
            throw error;
        }
    }

    async createBottle(bottleData: Omit<Bottle, "id">): Promise<Bottle> {
        try {
            // Crear FormData
            const formData = new FormData();
            
            // Añadir todos los campos al FormData
            formData.append('name', bottleData.name);
            formData.append('brand', bottleData.brand);
            formData.append('type', bottleData.type);
            formData.append('category', bottleData.category);
            formData.append('color', bottleData.color);
            formData.append('milliliters', bottleData.milliliters.toString());
            formData.append('height', bottleData.height.toString());
            formData.append('countryOfOrigin', bottleData.countryOfOrigin);
            formData.append('manufacture', bottleData.manufacture);
            formData.append('cost', bottleData.cost.toString());
            formData.append('retailPrice', bottleData.retailPrice.toString());
            formData.append('container', bottleData.container || '');
            
            // Campos opcionales
            if (bottleData.barcode) formData.append('barcode', bottleData.barcode);
            if (bottleData.QRCode) formData.append('QRCode', bottleData.QRCode);
            if (bottleData.productionDate) formData.append('productionDate', bottleData.productionDate);
            
            // Manejar la foto
            if (bottleData.photo) {
                formData.append('photo', bottleData.photo);
            }

            const response = await api.post('/bottle', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            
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