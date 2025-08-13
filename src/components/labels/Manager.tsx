import React, { useState } from "react";
import { useBottleLabelManager } from "@/hooks/useBottleLabelManager";
import BottleLabelHeader from "./BottleLabelHeader";
import BottleLabelSearch from "./BottleLabelSearch";
import BottleLabelGrid from "./BottleLabelGrid";
import BottleLabelTable from "./BottleLabelTable";
import BottleLabelPagination from "./BottleLabelPagination";
import BottleLabelDetailModal from "./BottleLabelDetailModal";
import ExportLabelsButton from "./ExportLabelsButton";
import { FaBarcode, FaSync } from "react-icons/fa";
import type { BottleLabel } from "@/core/models/labelBottle";
import Loader from "../ui/Loader";
import UpcLookupModal from "./UpcLookupModal";
import { Toast } from "../ui/Toast";

const BottleLabelManager: React.FC = () => {
  const manager = useBottleLabelManager();
  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // State for the modal
  const [selectedLabel, setSelectedLabel] = useState<BottleLabel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpcModalOpen, setIsUpcModalOpen] = useState(false);

  // Function to open the modal with a specific label
  const openLabelDetail = (label: BottleLabel) => {
    setSelectedLabel(label);
    setIsModalOpen(true);
  };

  // Function to close the modal
  const closeModal = () => {
    setIsModalOpen(false);
    // Optionally clear the selected label after a delay
    setTimeout(() => setSelectedLabel(null), 300);
  };

  // Function to synchronize labels
  const handleSynchronizeLabels = async () => {
    if (isSynchronizing) return;

    setIsSynchronizing(true);
    try {
      // Here we call the synchronization function from the manager

      // You could also add a specific function for synchronization in the hook
      await manager.synchronizeBottles();
      await manager.refreshData();
    } catch (error) {
      console.error("Error synchronizing bottle labels:", error);
    } finally {
      setIsSynchronizing(false);
    }
  };

  const {
    isLoading,
    error,
    viewType,
    labels,
    filteredCount,
    totalCount,
    refreshData,
  } = manager;

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={refreshData}
          className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="success"
          duration={1800}
          onClose={() => setToastMessage(null)}
        />
      )}
      {/* Header with view controllers and synchronization */}
      <div className="border-b border-gray-200">
        <div className="p-4 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex-1 mb-3 sm:mb-0">
            <BottleLabelHeader
              viewType={viewType}
              setViewType={manager.setViewType}
              filteredCount={filteredCount}
              totalCount={totalCount}
            />
          </div>

          <div className="flex items-center space-x-2">
            <ExportLabelsButton
              labels={labels}
              isLoading={isLoading || isSynchronizing}
            />
            <button
              className={`
                flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200
                ${
                  isSynchronizing || isLoading
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }
              `}
              onClick={handleSynchronizeLabels}
              title="Synchronize Labels"
              disabled={isSynchronizing || isLoading}
            >
              <FaSync
                className={`mr-1.5 h-3.5 w-3.5 ${
                  isSynchronizing ? "animate-spin" : ""
                }`}
              />
              <span className="hidden sm:inline">
                {isSynchronizing ? "Synchronizing..." : "Synchronize"}
              </span>
            </button>

            <button
              className="flex items-center px-3 py-1.5 rounded-md bg-accent text-white hover:bg-accent-dark transition-all"
              onClick={() => setIsUpcModalOpen(true)}
            >
              <FaBarcode className="mr-2" />
              Buscar por UPC
            </button>

            <UpcLookupModal
              open={isUpcModalOpen}
              onClose={() => setIsUpcModalOpen(false)}
              onSuccess={() => setToastMessage("PQR sent successfully!")}
            />
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="p-4 border-b border-gray-200">
        <BottleLabelSearch
          searchTerm={manager.searchTerm}
          setSearchTerm={manager.setSearchTerm}
          categoryFilter={manager.categoryFilter}
          setCategoryFilter={manager.setCategoryFilter}
          categories={manager.categories}
          sortOption={manager.sortOption}
          setSortOption={manager.setSortOption}
        />
      </div>

      {/* Main content */}
      {labels.length === 0 ? (
        <div className="text-center py-12 px-4">
          <p className="text-gray-500 text-lg">
            No labels found matching your search criteria.
          </p>
        </div>
      ) : (
        <div className="p-4">
          {viewType === "grid" ? (
            <BottleLabelGrid labels={labels} onLabelClick={openLabelDetail} />
          ) : (
            <BottleLabelTable
              labels={labels}
              sortOption={manager.sortOption}
              setSortOption={manager.setSortOption}
              onLabelClick={openLabelDetail}
            />
          )}
        </div>
      )}

      {/* Pagination */}
      <div className="p-4 border-t border-gray-200">
        <BottleLabelPagination
          currentPage={manager.currentPage}
          totalPages={manager.totalPages}
          setCurrentPage={manager.setCurrentPage}
          itemsPerPage={manager.itemsPerPage}
          setItemsPerPage={manager.setItemsPerPage}
        />
      </div>

      {/* Details modal */}
      <BottleLabelDetailModal
        isOpen={isModalOpen}
        onClose={closeModal}
        label={selectedLabel}
      />
    </div>
  );
};

export default BottleLabelManager;
