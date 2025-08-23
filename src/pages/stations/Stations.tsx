import { useState, useEffect } from "react";
import { useStations } from "@/context/StationContext";
import { Toast } from "@/components/ui/Toast";
import { StationsTable } from "@/components/stations/StationsTable";
import { StationModal } from "@/components/stations/StationModal";
import { StationSettingsModal } from "@/components/stations/StationSettingsModal";
import type { Station } from "@/core/models/station";
import Header from "@/components/ui/Header";
import { FaPlus } from "react-icons/fa";
import HeaderFilters from "@/components/ui/HeaderFilter";
import { useUser } from "@/hooks/useUser";

export default function Stations() {
  const { hasPermision } = useUser();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editStation, setEditStation] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const {
    stations,
    isLoading,
    error,
    fetchStations,
    createStation,
    updateStation,
    deleteStation,
    clearError,
  } = useStations();

  // Filter stations by search term
  const filteredStations = searchTerm
    ? stations.filter(
      (station) =>
        station.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.shedule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.days_attention
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()),
    )
    : stations;

  // Pagination logic
  const totalItems = filteredStations.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const currentStations = filteredStations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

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
        // Adjust page if needed
        if (currentStations.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
        setTimeout(() => setToastMessage(null), 5000);
      } catch (error) {
        // Error handled by context
      }
    }
  };

  const handleSettinsStation = async (station: Station) => {
    setIsSettingsModalOpen(true);
    setEditStation(station);
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset to first page on search
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="container mx-auto max-w-7xl">

        <Header
          title="Station Management"
          buttons={[
            hasPermision({ action: "create", resource: "station" }) && (
              <button
                key="Add Station"
                onClick={handleOpenAddModal}
                className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <FaPlus />
                <span>Add Station</span>
              </button>
            )
          ].filter(Boolean) as React.ReactElement[]}
          filters={
            <HeaderFilters
              filters={{
                search: searchTerm
              }}
              onFiltersChange={(e) => {
                handleSearch(e.search!);
              }}
              searchConfig={{
                placeholder: "Search stations...",
                key: "search",
              }}
              filterConfigs={[]}
            />}
        />
        <StationsTable
          stations={currentStations}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          totalItems={totalItems}
          isLoading={isLoading}
          onPageChange={handlePageChange}
          onEdit={handleEditStation}
          onDelete={handleDeleteStation}
          onSettings={handleSettinsStation}
        />
        {isAddModalOpen && (
          <StationModal
            onClose={handleCloseAddModal}
            onSave={editStation ? handleUpdateStation : handleAddStation}
            initialData={editStation}
          />
        )}
        {isSettingsModalOpen && (
          <StationSettingsModal
            onSave={() => { }}
            onClose={() => {
              setIsSettingsModalOpen(false);
            }}
            station={editStation}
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
