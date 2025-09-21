import type { CreateEvent, UpdateEvent, FilterEvent } from "@/core/models/event";
import api from "./config/apiConfig";
import type { PaginatedResponse, PaginationParams } from "./paginationService";
import { paginationService } from "./paginationService";

class EventService {
  async createEvent(eventData: CreateEvent): Promise<any> {
    try {
      const response = await api.post("/event", eventData);
      if (response.status !== 201) {
        throw new Error(`Error creating event: ${response.statusText}`);
      }
      return await response.data;
    } catch (error) {
      console.error("Error creating event:", error);
      throw error;
    }
  }

  async fetchEvent(eventId: number): Promise<any> {
    try {
      const response = await api.get(`/event/${eventId}`);
      if (response.status !== 200) {
        throw new Error(`Error fetching event ${eventId}: ${response.statusText}`);
      }
      return await response.data;
    } catch (error) {
      console.error("Error fetching event:", error);
      throw error;
    }
  }

  async updateEvent(eventId: number, payload: UpdateEvent): Promise<any> {
    try {
      const response = await api.patch(`/event/${eventId}`, payload);
      if (response.status !== 200) {
        throw new Error(`Error updating event ${eventId}: ${response.statusText}`);
      }
      return await response.data;
    } catch (error) {
      console.error("Error updating event:", error);
      throw error;
    }
  }

  async deleteEvent(eventId: number): Promise<void> {
    try {
      const response = await api.delete(`/event/${eventId}`);
      if (response.status !== 200 && response.status !== 204) {
        throw new Error(`Error deleting event ${eventId}: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      throw error;
    }
  }

  async getEvents<T>(
    filters?: FilterEvent & PaginationParams,
  ): Promise<PaginatedResponse<T>> {
    try {
      return await paginationService.fetchPaginatedData<T>(
        "/event/paginated",
        filters || {},
      );
    } catch (error) {
      console.error("Error fetching paginated events:", error);
      throw error;
    }
  }
}
export const eventService = new EventService();