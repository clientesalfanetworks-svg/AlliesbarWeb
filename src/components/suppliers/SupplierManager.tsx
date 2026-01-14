import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { FaPlus, FaEye, FaEdit, FaTrash, FaBuilding, FaMapMarkerAlt, FaEnvelope, FaPhoneAlt } from "react-icons/fa";
import { useSupplierManager } from "@/hooks/useSupplierManager";
import SupplierHeader from "./SupplierHeader";
import SupplierSearch from "./SupplierSearch";
import SupplierGridItem from "./SupplierGridItem";
import SupplierFormModal from "./SupplierFormModal";
import SupplierDetailModal from "./SupplierDetailModal";
import { type Supplier } from "@/core/models/suppliers";
import Loader from "../ui/Loader";
import { Toast } from "../ui/Toast";
import DataTable from "@/components/ui/tables/DataTable";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const SupplierManager: React.FC = () => {
  const manager = useSupplierManager();
  const [searchParams, setSearchParams] = useSearchParams();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingDeleteSupplier, setPendingDeleteSupplier] = useState<Supplier | null>(null);

  // Fetch suppliers on component mount
  useEffect(() => {
    manager.refreshData();
  }, []);

  // Auto-open modal if add=true in URL
  useEffect(() => {
    const shouldAdd = searchParams.get('add') === 'true';
    if (shouldAdd) {
      // Remove the query parameter to avoid reopening on refresh
      searchParams.delete('add');
      setSearchParams(searchParams, { replace: true });
      
      // Open the create modal
      openCreateModal();
    }
  }, [searchParams, setSearchParams]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToastMessage(message);
    setToastType(type);
  };

  const openSupplierDetail = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setTimeout(() => setSelectedSupplier(null), 300);
  };

  const openCreateModal = () => {
    setSelectedSupplier(null);
    setIsEditing(false);
    setIsFormModalOpen(true);
  };

  const openEditModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsEditing(true);
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setTimeout(() => {
      setSelectedSupplier(null);
      setIsEditing(false);
    }, 300);
  };

  const handleCreateOrUpdateSupplier = async (data: any) => {
    setFormLoading(true);
    try {
      if (isEditing && selectedSupplier) {
        await manager.updateSupplier(selectedSupplier.id, data);
        showToast("Supplier updated successfully");
      } else {
        await manager.createSupplier(data);
        showToast("Supplier created successfully");
      }
    } catch (error) {
      console.error("Error saving supplier:", error);
      showToast(isEditing ? "Failed to update supplier" : "Failed to create supplier", "error");
    } finally {
      setFormLoading(false);
    }
  };

  const initiateDelete = (supplier: Supplier) => {
    setPendingDeleteSupplier(supplier);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (pendingDeleteSupplier) {
      try {
        await manager.deleteSupplier(pendingDeleteSupplier.id);
        showToast("Supplier deleted successfully");
      } catch (error) {
        console.error("Error deleting supplier:", error);
        showToast("Failed to delete supplier", "error");
      }
    }
    setIsConfirmOpen(false);
    setPendingDeleteSupplier(null);
  };

  const columns = [
    { key: "id", title: "ID", width: "60px" },
    {
      key: "supplier",
      title: "Supplier",
      render: (item: Supplier) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-md bg-accent bg-opacity-10 flex items-center justify-center">
            <FaBuilding className="text-accent" />
          </div>
          <div className="ml-3">
            <div className="text-sm font-medium text-gray-900">
              {item.name}
            </div>
            <div className="text-xs text-gray-500 flex items-center">
              <FaMapMarkerAlt className="mr-1" />
              {item.country || "N/A"}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      title: "Contact",
      render: (item: Supplier) => (
        <div className="space-y-1">
          {item.person_contact && (
            <div className="text-sm text-gray-900">{item.person_contact}</div>
          )}
          {item.email && (
            <div className="flex items-center text-xs text-gray-500">
              <FaEnvelope className="mr-1" />
              <span>{item.email}</span>
            </div>
          )}
          {item.phone && (
            <div className="flex items-center text-xs text-gray-500">
              <FaPhoneAlt className="mr-1" />
              <span>{item.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      title: "",
      width: "120px",
      render: (item: Supplier) => (
        <div className="flex justify-end space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openSupplierDetail(item);
            }}
            className="text-accent hover:text-accent-dark p-1.5"
            title="View details"
          >
            <FaEye />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(item);
            }}
            className="text-gray-600 hover:text-gray-800 p-1.5"
            title="Edit supplier"
          >
            <FaEdit />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              initiateDelete(item);
            }}
            className="text-red-500 hover:text-red-700 p-1.5"
            title="Delete supplier"
          >
            <FaTrash />
          </button>
        </div>
      ),
    },
  ];

  const renderGridItem = (item: Supplier) => (
    <div key={item.id}>
      <SupplierGridItem
        supplier={item}
        onDelete={() => initiateDelete(item)}
        onEdit={openEditModal}
        onView={openSupplierDetail}
      />
    </div>
  );

  if (manager.isLoading && manager.suppliers.length === 0) {
    return <Loader />;
  }

  if (manager.error && manager.suppliers.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{manager.error}</p>
        <button
          onClick={manager.refreshData}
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
          type={toastType}
          duration={2000}
          onClose={() => setToastMessage(null)}
        />
      )}

      <div className="border-b border-gray-200">
        <div className="p-4 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex-1 mb-3 sm:mb-0">
            <SupplierHeader
              filteredCount={manager.filteredCount}
              totalCount={manager.totalCount}
            />
          </div>

          <div>
            <button
              onClick={openCreateModal}
              className="flex items-center px-3 py-2 rounded-md bg-accent text-white hover:bg-accent-dark transition-all"
            >
              <FaPlus className="mr-2" />
              New Supplier
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 border-b border-gray-200">
        <SupplierSearch
          searchTerm={manager.searchTerm}
          setSearchTerm={manager.setSearchTerm}
          statusFilter={manager.statusFilter}
          setStatusFilter={manager.setStatusFilter}
          countryFilter={manager.countryFilter}
          setCountryFilter={manager.setCountryFilter}
          sortOption={manager.sortOption}
          setSortOption={manager.setSortOption}
          supplierCountries={manager.supplierCountries}
        />
      </div>

      <div className="p-4">
        {manager.suppliers.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-gray-500 text-lg mb-4">No suppliers found matching your search criteria.</p>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 rounded-md bg-accent text-white hover:bg-accent-dark transition-all"
            >
              <FaPlus className="mr-2" />
              Create your first supplier
            </button>
          </div>
        ) : (
          <DataTable
            data={manager.suppliers}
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
            onViewModeChange={mode => manager.setViewType(mode)}
            summaryData={[
              { title: "Total Suppliers", value: manager.totalCount || 0 },
              { 
                title: "Active Suppliers", 
                value: manager.suppliers.filter(s => s.active).length,
                color: "text-green-600"
              }
            ]}
            onRowClick={openSupplierDetail}
            renderGridItem={renderGridItem}
          />
        )}
      </div>

      <SupplierDetailModal
        isOpen={isDetailModalOpen}
        onClose={closeDetailModal}
        supplier={selectedSupplier}
        onEdit={openEditModal}
      />

      <SupplierFormModal
        isOpen={isFormModalOpen}
        onClose={closeFormModal}
        onSubmit={handleCreateOrUpdateSupplier}
        supplier={selectedSupplier}
        loading={formLoading}
      />

      <ConfirmDialog 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        message={pendingDeleteSupplier ? `Are you sure you want to delete supplier "${pendingDeleteSupplier.name}"?` : ""}
      />
    </div>
  );
};

export default SupplierManager;