import type { Notification } from "@/core/models/notification";
import api from "./config/apiConfig";

class NotificationService {

    async getNotifications(): Promise<Notification[]> {
        try {
            const response = await api.get('/notification-client');
            return response.data;
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    }

    async getNotificationById(id: number): Promise<Notification> {
        try {
            const response = await api.get(`/notification-client/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching notification with ID ${id}:`, error);
            throw error;
        }
    }

    async updateNotification(id: number, notificationData: Partial<Notification>): Promise<Notification> {
        try {
            const response = await api.patch(`/notification-client/${id}`, notificationData);
            return response.data;
        } catch (error) {
            console.error(`Error updating notification with ID ${id}:`, error);
            throw error;
        }
    }

    async clearNotifications(id: number): Promise<void> {
        try {
            const response = await api.delete(`/notification-client/${id}`);
            if (response.status === 200) {
                console.log(`Notification with ID ${id} cleared successfully.`);
            }
            return response.data;
        } catch (error) {
            console.error(`Error clearing notification with ID ${id}:`, error);
            throw error;
        }
    }
}
export const notificationService = new NotificationService();