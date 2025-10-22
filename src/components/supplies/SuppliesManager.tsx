import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaEye, FaPlus } from "react-icons/fa";
import { useSuppliesManager } from "@/hooks/useSuppliesManager";
import type { Supply } from "@/context/SuppliesContext";
import { TypeSuppliesOptions } from "@/core/models/supplies";
import SuppliesSearch from "./SuppliesSearch";
import SuppliesHeader from "./SuppliesHeader";
import SuppliesGridItem from "./SuppliesGridItem";
import SuppliesDetail from "./SuppliesDetail";
import AddSuppliesModal from "./AddSuppliesModal";
import Loader from "@/components/ui/Loader";
import DataTable from "../ui/tables/DataTable"; 
import { Toast } from "../ui/Toast"; 
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const SuppliesManager: React.FC = () => {
  const manager = useSuppliesManager();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selectedSupply, setSelectedSupply] = useState<Supply | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingDeleteSupply, setPendingDeleteSupply] = useState<Supply | null>(null);

  // Fetch supplies on component mount
  useEffect(() => {
    manager.refreshData();
  }, []);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToastMessage(message);
    setToastType(type);
  };

  const openSupplyDetail = (supply: Supply) => {
    setSelectedSupply(supply);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setTimeout(() => setSelectedSupply(null), 300);
  };

  const openCreateModal = () => {
    setSelectedSupply(null);
    setIsEditing(false);
    setIsFormModalOpen(true);
  };

  const openEditModal = (supply: Supply) => {
    setSelectedSupply(supply);
    setIsEditing(true);
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setTimeout(() => {
      setSelectedSupply(null);
      setIsEditing(false);
    }, 300);
  };

  const handleCreateOrUpdateSupply = async (data: any) => {
    setFormLoading(true);
    try {
      if (isEditing && selectedSupply) {
        await manager.updateSupply(selectedSupply.id, data);
        showToast("Supply updated successfully", "success");
      } else {
        await manager.createSupply(data);
        showToast("Supply created successfully", "success");
      }
      closeFormModal();
      manager.refreshData();
    } catch (error) {
      console.error("Error saving supply:", error);
      showToast("An error occurred while saving the supply", "error");
    } finally {
      setFormLoading(false);
    }
  };

  const initiateDelete = (supply: Supply) => {
    setPendingDeleteSupply(supply);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (pendingDeleteSupply) {
      try {
        await manager.deleteSupply(pendingDeleteSupply.id);
        showToast("Supply deleted successfully", "success");
        manager.refreshData();
      } catch (error) {
        console.error("Error deleting supply:", error);
        showToast("An error occurred while deleting the supply", "error");
      }
    }
    setIsConfirmOpen(false);
    setPendingDeleteSupply(null);
  };

  const columns = [
    {
      key: "id",
      title: "ID",
      width: "80px",
      render: (item: Supply) => (
        <div className="min-w-0">
          <span className="inline-flex items-center px-2 py-1 rounded bg-gray-100 text-gray-800 font-mono text-xs">
            {item.id}
          </span>
        </div>
      ),
    },
    {
      key: "name",
      title: "Name",
      render: (item: Supply) => (
        <div className="min-w-0">
          <div className="font-medium text-gray-900 truncate">{item.name}</div>
        </div>
      ),
    },
    {
      key: "type",
      title: "Type",
      render: (item: Supply) => (
        <div className="min-w-0">
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-navy-100 text-navy-800">
            {TypeSuppliesOptions[item.type] || item.type}
          </div>
        </div>
      ),
    },
    {
      key: "expiration_date",
      title: "Expiration Date",
      render: (item: Supply) => {
        const date = new Date(item.expiration_date);
        const today = new Date();
        const isExpired = !isNaN(date.getTime()) && date < today;
        const isCloseToExpire =
          !isExpired &&
          !isNaN(date.getTime()) &&
          date.getTime() - today.getTime() < 7 * 24 * 60 * 60 * 1000; // 7 days

        const displayDate = isNaN(date.getTime()) ? "-" : date.toLocaleDateString();

        return (
          <div className="min-w-0 flex items-center gap-2">
            <div className={`text-sm font-medium ${isExpired ? "text-red-600" : isCloseToExpire ? "text-amber-600" : "text-gray-700"} truncate`}>
              {displayDate}
            </div>
            {isExpired && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
                Expired
              </span>
            )}
            {!isExpired && isCloseToExpire && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                Expiring soon
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      title: "",
      width: "120px",
      render: (item: Supply) => (
        <div className="flex justify-end space-x-2">
          <button
            onClick={() => openSupplyDetail(item)}
            className="p-1 text-blue-600 hover:bg-navy-50 rounded"
            aria-label="View details"
          >
            <FaEye size={16} />
          </button>
          <button
            onClick={() => openEditModal(item)}
            className="p-1 text-amber-600 hover:bg-amber-50 rounded"
            aria-label="Edit"
          >
            <FaEdit size={16} />
          </button>
          <button
            onClick={() => initiateDelete(item)}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            aria-label="Delete"
          >
            <FaTrash size={16} />
          </button>
        </div>
      ),
    },
  ];

  const renderGridItem = (item: Supply) => (
    <div key={item.id} className="mb-4">
      <SuppliesGridItem
        supply={item}
        onDelete={() => initiateDelete(item)}
        onEdit={() => openEditModal(item)}
        onView={() => openSupplyDetail(item)}
      />
    </div>
  );

  if (manager.isLoading && manager.supplies.length === 0) {
    return <Loader />;
  }

  if (manager.error && manager.supplies.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-500 mb-4">Error loading supplies</div>
        <p className="text-gray-700 mb-4">{manager.error}</p>
        <button
          onClick={() => manager.refreshData()}
          className="px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* card wrapper to ensure white background and clean separation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-6">
          {/* header + action */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <SuppliesHeader
              filteredCount={manager.filteredCount}
              totalCount={manager.totalCount}
            />
            <div className="flex items-center space-x-3">
              <button
                onClick={openCreateModal}
                className="flex items-center space-x-2 px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors"
              >
                <FaPlus size={14} />
                <span>Add Supply</span>
              </button>
            </div>
          </div>

          {/* search / filters */}
          <div>
            <SuppliesSearch
              searchTerm={manager.searchTerm}
              setSearchTerm={manager.setSearchTerm}
              typeFilter={manager.typeFilter}
              setTypeFilter={manager.setTypeFilter}
              expirationDateRange={manager.expirationDateRange}
              setExpirationDateRange={manager.setExpirationDateRange}
              sortOption={manager.sortOption}
              setSortOption={manager.setSortOption}
            />
          </div>

          {/* list / table area */}
          <div>
            {manager.supplies.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No supplies found</h3>
                <p className="text-gray-500 mb-6">
                  {manager.searchTerm || manager.typeFilter
                    ? "Try changing your search criteria"
                    : "Get started by adding your first supply"}
                </p>
                {!manager.searchTerm && !manager.typeFilter && (
                  <button
                    onClick={openCreateModal}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-navy-700 hover:bg-navy-800"
                  >
                    <FaPlus className="mr-2 -ml-1" size={14} />
                    Add New Supply
                  </button>
                )}
              </div>
            ) : (
              // DataTable stays inside card; ensure wrapper uses neutral border color
              <div className="overflow-x-auto">
                <DataTable
                  data={manager.supplies}
                  columns={columns}
                  pagination={{
                    totalItems: manager.totalCount || 0,
                    itemsPerPage: manager.itemsPerPage,
                    currentPage: manager.currentPage,
                    totalPages: manager.totalPages,
                    hasNextPage: manager.currentPage < manager.totalPages,
                    hasPreviousPage: manager.currentPage > 1,
                  }}
                  loading={manager.isLoading}
                  error={manager.error || undefined}
                  onPageChange={(page) => manager.setCurrentPage(page)}
                  actionColumn={false}
                  initialViewMode={manager.viewType}
                  onViewModeChange={(mode) => manager.setViewType(mode)}
                  renderGridItem={renderGridItem}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <SuppliesDetail
        isOpen={isDetailModalOpen}
        onClose={closeDetailModal}
        supply={selectedSupply}
      />

      {/* Form Modal */}
      <AddSuppliesModal
        isOpen={isFormModalOpen}
        onClose={closeFormModal}
        onSubmit={handleCreateOrUpdateSupply}
        isLoading={formLoading}
        supply={selectedSupply}
        isEditing={isEditing}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to delete the supply "${pendingDeleteSupply?.name}"? This action cannot be undone.`}
      />

      {/* Toast */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
};

export default SuppliesManager;