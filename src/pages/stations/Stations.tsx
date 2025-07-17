import { useState, useEffect } from "react";
import { useStationContext } from "@/context/StationContext";
import { Toast } from "@/components/ui/Toast";
import { StationsHeader } from "@/components/stations/StationsHeader";
import { StationsTable } from "@/components/stations/StationsTable";
import { StationModal } from "@/components/stations/StationModal";

export default function Stations() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  type Station = {
    id: number;
    type: string;
    days_attention: string;
    // Add other station properties if needed
  };
  const [editStation, setEditStation] = useState<Station | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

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
    } catch (error: any) {
      let userMessage = "Unexpected error";
      if (error.response && error.response.data) {
        if (Array.isArray(error.response.data.message)) {
          userMessage = error.response.data.message.join(", ");
        } else if (typeof error.response.data.message === "string") {
          userMessage = error.response.data.message;
        } else if (error.response.data.error) {
          userMessage = error.response.data.error;
        }
      } else if (error.message) {
        userMessage = error.message;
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
      await updateStation(editStation.id, stationData);
      setIsAddModalOpen(false);
      setToastMessage({
        type: "success",
        message: "Station updated successfully",
      });
      setTimeout(() => setToastMessage(null), 5000);
    } catch (error: any) {
      let userMessage = "Unexpected error";
      if (error.response && error.response.data) {
        if (Array.isArray(error.response.data.message)) {
          userMessage = error.response.data.message.join(", ");
        } else if (typeof error.response.data.message === "string") {
          userMessage = error.response.data.message;
        } else if (error.response.data.error) {
          userMessage = error.response.data.error;
        }
      } else if (error.message) {
        userMessage = error.message;
      }
      setToastMessage({
        type: "error",
        message: userMessage,
      });
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleDeleteStation = async (stationId: number) => {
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

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="container mx-auto max-w-7xl">
        <StationsHeader onAdd={handleOpenAddModal} />
        <StationsTable
          stations={stations}
          isLoading={isLoading}
          onEdit={handleEditStation}
          onDelete={handleDeleteStation}
        />
        {isAddModalOpen && (
          <StationModal
            onClose={handleCloseAddModal}
            onSave={editStation ? handleUpdateStation : handleAddStation}
            initialData={editStation}
          />
        )}
        {toastMessage && (
          <Toast
            type={toastMessage.type}
            message={toastMessage.message}
            onClose={() => setToastMessage(null)}
          />
        )}
      </div>
    </div>
  );
}
