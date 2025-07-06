import processService from "./config/processServiceConfig";
import type { ProcessBottleImageDto } from "./dto/processBottleImage.dto";

class SensorService {
    async processImage(data: ProcessBottleImageDto): Promise<any> {
        try {
            const body = JSON.stringify({
                image_data: data.image_data,
                max_volume: data.max_volume
            });

            const response = await processService.post(
                "/detect-liquid-level-base64",
                body,
                {
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            return response.data;
        } catch (error) {
            console.error("Error in sensor service:", error);
            throw error;
        }
    }
}

const sensorService = new SensorService();
export default sensorService;