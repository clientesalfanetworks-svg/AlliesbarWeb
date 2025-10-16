import type { ChatBot } from "@/core/models/chatBot";
import api from "./config/apiConfig";

class ChatBotService {
    async chatbot(data: ChatBot): Promise<any> {
        try {
            const response = await api.post('/chat-bot', data)
            if (response.status !== 201) {
                throw new Error(`Error creating inventory: ${response.statusText}`);
            }
            return response.data;
        } catch (error) {
            console.error("Error creating inventory:", error);
            throw error;
        }
    }
}
export const chatBotService = new ChatBotService();