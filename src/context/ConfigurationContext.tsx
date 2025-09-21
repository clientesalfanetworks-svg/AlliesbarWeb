import React, { createContext, useContext, useState, useCallback } from "react";
import type {
  Configuration,
  CreateConfiguration,
  UpdateConfiguration,
} from "@/core/models/configuration";
import { configurationService } from "@/services/configurationService";

interface ConfigurationContextType {
  configurations: Configuration[];
  selected?: Configuration | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  fetchConfigurations: () => Promise<void>;
  fetchConfiguration: (id: number | string) => Promise<Configuration | undefined>;
  createConfiguration: (payload: CreateConfiguration) => Promise<Configuration | undefined>;
  updateConfiguration: (id: number | string, payload: UpdateConfiguration) => Promise<Configuration | undefined>;
  refreshData: () => Promise<void>;
  clearMessages: () => void;
  setSelected: (c?: Configuration | null) => void;
}

export const ConfigurationContext = createContext<ConfigurationContextType | undefined>(undefined);

export function ConfigurationProvider({ children }: { children: React.ReactNode }) {
  const [configurations, setConfigurations] = useState<Configuration[]>([]);
  const [selected, setSelected] = useState<Configuration | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  const fetchConfigurations = useCallback(async () => {
    clearMessages();
    setLoading(true);
    try {
      const res = await configurationService.getAllConfigurations();
      setConfigurations(res || []);
    } catch (err) {
      console.error("Error fetching configurations:", err);
      setError("Error fetching configurations");
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const fetchConfiguration = useCallback(async (id: number | string) => {
    clearMessages();
    setLoading(true);
    try {
      const res = await configurationService.getConfigurationById(id);
      setSelected(res);
      return res;
    } catch (err) {
      console.error(`Error fetching configuration ${id}:`, err);
      setError("Error fetching configuration");
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const createConfiguration = useCallback(async (payload: CreateConfiguration) => {
    clearMessages();
    setLoading(true);
    try {
      const created = await configurationService.createConfiguration(payload);
      setSuccessMessage("Configuration created");
      // refresh list async
      setTimeout(() => fetchConfigurations(), 0);
      return created;
    } catch (err) {
      console.error("Error creating configuration:", err);
      setError("Error creating configuration");
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [clearMessages, fetchConfigurations]);

  const updateConfiguration = useCallback(async (id: number | string, payload: UpdateConfiguration) => {
    clearMessages();
    setLoading(true);
    try {
      const updated = await configurationService.updateConfiguration(id, payload);
      setSuccessMessage("Configuration updated");
      // refresh list async
      setTimeout(() => fetchConfigurations(), 0);
      return updated;
    } catch (err) {
      console.error(`Error updating configuration ${id}:`, err);
      setError("Error updating configuration");
      return undefined;
    } finally {
      setLoading(false);
    }
  }, [clearMessages, fetchConfigurations]);

  const refreshData = useCallback(() => {
    return fetchConfigurations();
  }, [fetchConfigurations]);

  const value = React.useMemo(() => ({
    configurations,
    selected,
    loading,
    error,
    successMessage,
    fetchConfigurations,
    fetchConfiguration,
    createConfiguration,
    updateConfiguration,
    refreshData,
    clearMessages,
    setSelected,
  }), [
    configurations, selected, loading, error, successMessage,
    fetchConfigurations, fetchConfiguration, createConfiguration, updateConfiguration, refreshData, clearMessages,
  ]);

  return (
    <ConfigurationContext.Provider value={value}>
      {children}
    </ConfigurationContext.Provider>
  );
}

export function useConfigurations() {
  const ctx = useContext(ConfigurationContext);
  if (!ctx) throw new Error("useConfigurations must be used within a ConfigurationProvider");
  return ctx;
}