import { useState, useEffect } from "react";
import { useStationContext } from "@/context/StationContext";

type ToastMessage = {
  type: "success" | "error";
  message: string;
} | null;

export function useStationsManager() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  type Station = {
    id: string | number;
    // add other properties as needed
    [key: string]: any;
  };

  const [editStation, setEditStation] = useState<Station | null>(null);
  const [toastMessage, setToastMessage] = useState<ToastMessage>(null);

  const {
    stations,
    isLoading,
    error,
    fetchStations,
    createStation,
    updateStation,
    deleteStation,
    clearError,
  } = useStationContext();

  useEffect(() => {
    fetchStations();
  }, []);

  useEffect(() => {
    if (error) {
      setToastMessage({
        type: "error",
        message: error,
      });
      const timer = setTimeout(() => {
        clearError();
        setToastMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const handleOpenAddModal = () => {
    setEditStation(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
  };

  const handleAddStation = async (stationData: any) => {
    try {
      await createStation(stationData);
      setIsAddModalOpen(false);
      setToastMessage({
        type: "success",
        message: "Station created successfully",
      });
      setTimeout(() => setToastMessage(null), 5000);
    } catch (error: unknown) {
      let userMessage = "Unexpected error";
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as any).response === "object" &&
        (error as any).response !== null &&
        "data" in (error as any).response
      ) {
        const response = (error as any).response;
        if (Array.isArray(response.data.message)) {
          userMessage = response.data.message.join(", ");
        } else if (typeof response.data.message === "string") {
          userMessage = response.data.message;
        } else if (response.data.error) {
          userMessage = response.data.error;
        }
      } else if (
        typeof error === "object" &&
        error !== null &&
        "message" in error &&
        typeof (error as any).message === "string"
      ) {
        userMessage = (error as any).message;
      }
      setToastMessage({
        type: "error",
        message: userMessage,
      });
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleEditStation = (station: any) => {
    setEditStation(station);
    setIsAddModalOpen(true);
  };

  const handleUpdateStation = async (stationData: any) => {
    if (!editStation) return;
    try {
      await updateStation(Number(editStation.id), stationData);
      setIsAddModalOpen(false);
      setToastMessage({
        type: "success",
        message: "Station updated successfully",
      });
      setTimeout(() => setToastMessage(null), 5000);
    } catch (error: unknown) {
      let userMessage = "Unexpected error";
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as any).response === "object" &&
        (error as any).response !== null &&
        "data" in (error as any).response
      ) {
        const response = (error as any).response;
        if (Array.isArray(response.data.message)) {
          userMessage = response.data.message.join(", ");
        } else if (typeof response.data.message === "string") {
          userMessage = response.data.message;
        } else if (response.data.error) {
          userMessage = response.data.error;
        }
      } else if (
        typeof error === "object" &&
        error !== null &&
        "message" in error &&
        typeof (error as any).message === "string"
      ) {
        userMessage = (error as any).message;
      }
      setToastMessage({
        type: "error",
        message: userMessage,
      });
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleDeleteStation = async (stationId: any) => {
    if (window.confirm("Are you sure you want to delete this station?")) {
      try {
        await deleteStation(stationId);
        setToastMessage({
          type: "success",
          message: "Station deleted successfully",
        });
        setTimeout(() => setToastMessage(null), 5000);
      } catch (error) {
        // Error handled by context
      }
    }
  };

  return {
    stations,
    isLoading,
    isAddModalOpen,
    editStation,
    toastMessage,
    handleOpenAddModal,
    handleCloseAddModal,
    handleAddStation,
    handleEditStation,
    handleUpdateStation,
    handleDeleteStation,
    setToastMessage,
  };
}
