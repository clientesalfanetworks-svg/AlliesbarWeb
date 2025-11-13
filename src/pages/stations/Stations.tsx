import { useState, useEffect } from "react";
import { useStations } from "@/context/StationContext";
import { Toast } from "@/components/ui/Toast";
import { StationModal } from "@/components/stations/StationModal";
import { StationSettingsModal } from "@/components/stations/StationSettingsModal";
import { JobProgressToast } from "@/components/ui/JobProgressToast";
import type { Station } from "@/core/models/station";
import Header from "@/components/ui/Header";
import {
  FaBoxes,
  FaCalendarAlt,
  FaClock,
  FaEdit,
  FaPlus,
  FaRegEdit,
} from "react-icons/fa";
import HeaderFilters from "@/components/ui/HeaderFilter";
import { useUser } from "@/hooks/useUser";
import DataTable from "@/components/ui/tables/DataTable";
import { IoMdSettings } from "react-icons/io";
import { MdOutlineChangeCircle } from "react-icons/md";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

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
  const [confirmStatus, setConfirmStatus] = useState<{
    station: Station;
    nextStatus: string;
  } | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  const {
    stations,
    isLoading,
    error,
    createStation,
    updateStation,
    changeStatus,
    clearError,
    pagination,
    currentFilter,
    fetchPaginatedStations,
    fetchstationJobId,
  } = useStations();

  // Filter stations by search term
  const filteredStations = searchTerm
    ? stations.filter(
        (station) =>
          station.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          station.shedule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          station.days_attention
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      )
    : stations;

  // Pagination logic
  const currentStations = filteredStations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    fetchPaginatedStations({
      ...currentFilter,
      page: currentPage,
      limit: itemsPerPage,
    });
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
      const response = await createStation(stationData);

      if (response && response.statusCode && response.statusCode !== 201) {
        setToastMessage({
          type: "error",
          message: `${response.message}`,
        });
        setTimeout(() => setToastMessage(null), 5000);
        return;
      }

      // Close the add modal
      setIsAddModalOpen(false);

      // Refresh the stations table immediately to show the new station
      await fetchPaginatedStations({
        ...currentFilter,
        page: currentPage,
        limit: itemsPerPage,
      });

      // Get the job ID from the response
      const responseJobId = response?.jobId;

      if (responseJobId) {
        // Set the job ID to trigger the toast
        setJobId(responseJobId);

        // Display a toast that we're creating the station
        setToastMessage({
          type: "success",
          message:
            "Station creation in progress. You can track the progress in the notification.",
        });
        setTimeout(() => setToastMessage(null), 5000);
      } else {
        // If no job ID, just show success message
        setToastMessage({
          type: "success",
          message: "Station created successfully",
        });
        setTimeout(() => setToastMessage(null), 5000);
      }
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
      const response = await updateStation(editStation.id, stationData);
      console.log(response, "kakak");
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

  const handleConfirmStatus = async (station: Station) => {
    try {
      const response = await changeStatus(station);
      if (response.statusCode) {
        setToastMessage({
          type: "error",
          message: response.message,
        });
      } else {
        setToastMessage({
          type: "success",
          message: station.is_active
            ? "Station deactivated successfully"
            : "Station activated successfully",
        });
      }

      // Adjust page if needed
      if (currentStations.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      setTimeout(() => setToastMessage(null), 5000);
    } catch (error) {
      // Error handled by context
    }
  };

  const handleDisableEnableStation = (station: Station) => {
    const nextStatus = station.is_active ? "INACTIVE" : "ACTIVE";
    setConfirmStatus({ station, nextStatus });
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

    // Esta es la línea clave - llama a fetchPaginatedStations con la nueva página
    fetchPaginatedStations({
      ...currentFilter,
      page: page, // Usa el nuevo valor de página, no currentPage
      limit: itemsPerPage,
    });
  };

  const columns = [
    {
      key: "type",
      title: "Type",
      width: "60px",
    },
    {
      key: "shedule",
      title: "Schedule",
    },
    {
      key: "days_attention",
      title: "Days of Attention",
    },
    {
      key: "is_active",
      title: "Status",
      render: (station: any) => (
        <div>
          {station.is_active ? (
            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
              Active
            </span>
          ) : (
            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
              Inactive
            </span>
          )}
        </div>
      ),
    },
    {
      key: "_count.inventories",
      title: "Stock",
    },
  ];

  const actions = [
    {
      label: "Edit station",
      onClick: (station: Station) => {
        handleEditStation(station);
      },
      icon: FaRegEdit,
    },
    {
      label: "Settings",
      onClick: (station: Station) => {
        handleSettinsStation(station);
      },
      icon: IoMdSettings,
    },
    {
      label: "Change status",
      onClick: (station: Station) => {
        handleDisableEnableStation(station!);
      },
      icon: MdOutlineChangeCircle,
    },
  ];

  const renderGridItem = (station: Station) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg mb-1">
            {station.type}
          </h3>
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <FaBoxes className="mr-2 text-xs" />
            <span>{station._count?.inventories ?? 0} items in stock</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center text-sm text-gray-600">
          <FaClock className="mr-2 text-xs flex-shrink-0" />
          <span className="truncate">{station.shedule}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <FaCalendarAlt className="mr-2 text-xs flex-shrink-0" />
          <span className="truncate">{station.days_attention}</span>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row right-0 mt-4 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[140px]">
        <button
          onClick={() => {
            handleEditStation(station);
          }}
          className="w-full flex items-center px-2 py-3 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100"
        >
          <FaEdit className="mr-3 text-[#092360]" />
          Edit
        </button>
        <button
          onClick={() => {
            handleSettinsStation(station);
          }}
          className="w-full flex items-center px-2 py-3 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100"
        >
          <IoMdSettings className="mr-3 text-orange-500" />
          Settings
        </button>
        <button
          onClick={() => {
            if (station.id !== undefined) {
              handleDisableEnableStation(station);
            }
          }}
          className="w-full flex items-center px-2 py-3 text-sm text-red-600 hover:bg-red-50"
        >
          <MdOutlineChangeCircle className="mr-3" />
          {station.is_active ? "Disable" : "Active"}
        </button>
      </div>
    </div>
  );

  const handleSaveStationSettings = (changedSettings: any[]) => {
    setToastMessage({
      type: "success",
      message: `Station settings updated successfully (${
        changedSettings.length
      } item${changedSettings.length !== 1 ? "s" : ""})`,
    });
    setTimeout(() => setToastMessage(null), 5000);
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="container mx-auto max-w-7xl">
        <Header
          title="Outlet Management"
          buttons={
            [
              // Add station button
              hasPermision({ action: "create", resource: "station" }) && (
                <button
                  key="Add Station"
                  onClick={handleOpenAddModal}
                  className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <FaPlus />
                  <span>Add Outlet</span>
                </button>
              ),
            ].filter(Boolean) as React.ReactElement[]
          }
          filters={
            <HeaderFilters
              filters={{
                search: searchTerm,
              }}
              onFiltersChange={(e) => {
                handleSearch(e.search!);
              }}
              searchConfig={{
                placeholder: "Search outlets...",
                key: "search",
              }}
              filterConfigs={[]}
            />
          }
        />
        <DataTable
          data={stations}
          columns={columns}
          pagination={pagination}
          loading={isLoading}
          error={error || undefined}
          onPageChange={handlePageChange}
          initialViewMode="list"
          actions={actions}
          renderGridItem={renderGridItem}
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
            onSave={handleSaveStationSettings}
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

        {confirmStatus && (
          <ConfirmModal
            message={
              confirmStatus.nextStatus === "ACTIVE"
                ? "Do you want to activate this client?"
                : "Do you want to deactivate this client?"
            }
            onConfirm={() => {
              handleConfirmStatus(confirmStatus.station);
              setConfirmStatus(null);
            }}
            onCancel={() => setConfirmStatus(null)}
          />
        )}

        {jobId && (
          <JobProgressToast
            jobId={jobId}
            title="Outlet Creation"
            onClose={() => setJobId(null)}
            onJobComplete={() => {
              // Cuando el trabajo esté completo, actualizamos la tabla final
              setJobId(null);
              fetchPaginatedStations({
                ...currentFilter,
                page: currentPage,
                limit: itemsPerPage,
              });
              setToastMessage({
                type: "success",
                message: "Station created successfully!",
              });
              setTimeout(() => setToastMessage(null), 5000);
            }}
            fetchJobStatus={fetchstationJobId}
          />
        )}
      </div>
    </div>
  );
}
