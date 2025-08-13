import api from "./config/apiConfig";

class BottleeClientService {
    async getLookupUpc(upc: string): Promise<any> {
        try {
            const response = await api.post(`/client-bottle/lookup-upc/`, { upc });
            if (!response.status || response.status !== 200) {
                throw new Error(`Error fetching bottle with UPC ${upc}`);
            }

            return await response.data;
        } catch (error) {
            console.error(`Error fetching bottle with UPC ${upc}:`, error);
            throw error;
        }
    }
}
export default BottleeClientService;