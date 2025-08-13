import React, { createContext, useContext, useState } from "react";
import BottleeClientService from "@/services/bottleClientService";

interface BottleClientContextType {
  loading: boolean;
  error: string | null;
  lookupUpc: (upc: string) => Promise<any>;
  clearMessages: () => void;
}

const BottleClientContext = createContext<BottleClientContextType | undefined>(undefined);

export function BottleClientProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clientService = new BottleeClientService();

  const clearMessages = () => setError(null);

  const lookupUpc = async (upc: string) => {
    setLoading(true);
    clearMessages();
    try {
      const data = await clientService.getLookupUpc(upc);
      setError(null);
      return data;
    } catch (err: any) {
      setError("No se encontró información para ese UPC");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottleClientContext.Provider value={{ loading, error, lookupUpc, clearMessages }}>
      {children}
    </BottleClientContext.Provider>
  );
}

export function useBottleClient() {
  const context = useContext(BottleClientContext);
  if (!context) {
    throw new Error("useBottleClient must be used within a BottleClientProvider");
  }
  return context;
}