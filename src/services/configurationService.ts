import type {
  CreateConfiguration,
  UpdateConfiguration,
  Configuration,
} from "@/core/models/configuration";
import api from "./config/apiConfig";

class ConfigurationService {
  async getAllConfigurations(): Promise<Configuration[]> {
    try {
      const res = await api.get("/configuration");
      if (res.status !== 200) throw new Error(res.statusText || "Failed to fetch configurations");
      return res.data as Configuration[];
    } catch (err) {
      console.error("Error fetching configurations:", err);
      throw err;
    }
  }

  async getConfigurationById(id: number | string): Promise<Configuration> {
    try {
      const res = await api.get(`/configuration/${id}`);
      if (res.status !== 200) throw new Error(res.statusText || `Failed to fetch configuration ${id}`);
      return res.data as Configuration;
    } catch (err) {
      console.error(`Error fetching configuration ${id}:`, err);
      throw err;
    }
  }

  async createConfiguration(payload: CreateConfiguration): Promise<Configuration> {
    try {
      const res = await api.post("/configuration", payload);
      if (res.status !== 201) throw new Error(res.statusText || "Error creating configuration");
      return res.data as Configuration;
    } catch (err) {
      console.error("Error creating configuration:", err);
      throw err;
    }
  }

  async updateConfiguration(id: number | string, payload: UpdateConfiguration): Promise<Configuration> {
    try {
      const res = await api.patch(`/configuration/${id}`, payload);
      if (res.status !== 200) throw new Error(res.statusText || `Error updating configuration ${id}`);
      return res.data as Configuration;
    } catch (err) {
      console.error(`Error updating configuration ${id}:`, err);
      throw err;
    }
  }
}

export const configurationService = new ConfigurationService();
export default configurationService;