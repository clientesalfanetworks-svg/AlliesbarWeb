import { useEffect, useState, useRef } from "react";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaSyncAlt } from "react-icons/fa";
import DataTable from "@/components/ui/tables/DataTable";
import type { Column } from "@/components/ui/tables/DataTable";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import type { PhysicalInventory } from "@/core/models/physicalInventory";
import { Toast } from "@/components/ui/Toast";
import PhysicalInventoryFormModal from "@/components/inventory/PhysicalInventoryFormModal";
import { CategoryBottleClient, TypeBottleClient } from "@/core/models/bottle";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Header from "@/components/ui/Header";
import HeaderFilters from "@/components/ui/HeaderFilter";
import ImageView from "@/components/ui/ImageView";

export default function PhysicalInventory() {
  const {
    physicalInventories,
    pagination,
    totalQuantity,
    totalCost,
    loading,
    error,
    successMessage,
    currentFilters,
    updateFilters,
    fetchPaginatedPhysicalInventories,
    deletePhysicalInventory,
    clearMessages,
  } = usePhysicalInventories();

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingInventory, setEditingInventory] = useState<PhysicalInventory | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [inventoryToDelete, setInventoryToDelete] = useState<number | null>(null);

  // Local filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Ref to control initial load
  const initialLoadDone = useRef(false);
  const prevFiltersRef = useRef<string>("");

  // Initial load and refetch when filters change
  useEffect(() => {
    const filtersKey = JSON.stringify({
      page: currentFilters.page,
      limit: currentFilters.limit,
      search: currentFilters.search,
      category: currentFilters.category,
      type: currentFilters.type,
      date_from: currentFilters.date_from,
      date_to: currentFilters.date_to,
    });

    // Only fetch if:
    // 1. It's the initial load
    // 2. OR filters have actually changed
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      prevFiltersRef.current = filtersKey;
      fetchPaginatedPhysicalInventories();
    } else if (prevFiltersRef.current !== filtersKey) {
      prevFiltersRef.current = filtersKey;
      fetchPaginatedPhysicalInventories();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFilters.page, currentFilters.limit, currentFilters.search, currentFilters.category, currentFilters.type, currentFilters.date_from, currentFilters.date_to]);

  // Apply filters
  const handleApplyFilters = () => {
    updateFilters({
      search: searchTerm || undefined,
      category: categoryFilter || undefined,
      type: typeFilter || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      page: 1,
    });
  };

  // Clear filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setCategoryFilter("");
    setTypeFilter("");
    setDateFrom("");
    setDateTo("");
    updateFilters({
      search: undefined,
      category: undefined,
      type: undefined,
      date_from: undefined,
      date_to: undefined,
      page: 1,
    });
  };

  // Open create modal
  const handleOpenCreateModal = () => {
    setEditingInventory(null);
    setIsFormModalOpen(true);
  };

  // Open edit modal
  const handleOpenEditModal = (inventory: PhysicalInventory) => {
    setEditingInventory(inventory);
    setIsFormModalOpen(true);
  };

  // Close form modal
  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingInventory(null);
  };

  // Handle form success
  const handleFormSuccess = () => {
    fetchPaginatedPhysicalInventories();
  };

  // Handle delete click
  const handleDeleteClick = (id: number) => {
    setInventoryToDelete(id);
    setShowDeleteConfirm(true);
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (inventoryToDelete) {
      try {
        await deletePhysicalInventory(inventoryToDelete);
        setShowDeleteConfirm(false);
        setInventoryToDelete(null);
        fetchPaginatedPhysicalInventories();
      } catch (err) {
        console.error("Error deleting physical inventory:", err);
      }
    }
  };

  // Cancel delete
  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setInventoryToDelete(null);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    updateFilters({ page });
  };

  // Format date for display
  const formatDate = (date: string) => {
    try {
      return new Date(date).toLocaleDateString();
    } catch {
      return date;
    }
  };

  // Handle filters change
  const handleFiltersChange = (newFilters: any) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.category !== undefined) setCategoryFilter(newFilters.category);
    if (newFilters.type !== undefined) setTypeFilter(newFilters.type);
    if (newFilters.date_from !== undefined) setDateFrom(newFilters.date_from);
    if (newFilters.date_to !== undefined) setDateTo(newFilters.date_to);
  };

  // Table columns
  const columns: Column[] = [
    {
      key: "id",
      title: "ID",
      width: "60px",
    },
    {
      key: "date",
      title: "Date",
      render: (item: PhysicalInventory) => formatDate(item.date),
      sortable: true,
    },
    {
      key: "time",
      title: "Time",
      render: (item: PhysicalInventory) => item.time,
    },
    {
      key: "bottle",
      title: "Bottle",
      render: (item: PhysicalInventory) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            <ImageView
              key={`table-${item.id}-${item.bottle?.id}`}
              src={item.bottle?.photo ?? null}
              alt={item.bottle?.name ?? "Bottle"}
              className="h-10 w-10 rounded-full object-cover border border-gray-200"
              isBottle
            />
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {item.bottle?.name || "N/A"}
            </div>
            <div className="text-xs text-gray-500">
              {item.bottle?.brand || ""}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      title: "Category",
      render: (item: PhysicalInventory) => (
        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
          {item.bottle?.category || "N/A"}
        </span>
      ),
    },
    {
      key: "type",
      title: "Type",
      render: (item: PhysicalInventory) => (
        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
          {item.bottle?.type || "N/A"}
        </span>
      ),
    },
    {
      key: "quantity",
      title: "Quantity",
      render: (item: PhysicalInventory) => (
        <span className="font-semibold text-gray-900">{item.quantity}</span>
      ),
    },
    {
      key: "cost",
      title: "Cost",
      render: (item: PhysicalInventory) => (
        <span className="text-gray-900">
          {item.cost ? `$${item.cost.toFixed(2)}` : "N/A"}
        </span>
      ),
    },
  ];

  return (
    <div className="p-6">
      {/* Toasts */}
      {error && (
        <Toast
          message={error}
          type="error"
          onClose={clearMessages}
          duration={5000}
        />
      )}
      {successMessage && (
        <Toast
          message={successMessage}
          type="success"
          onClose={clearMessages}
          duration={3000}
        />
      )}

      {/* Header */}
      <Header
        title="Physical Inventory Count"
        buttons={
          [
            <button
              key="refresh"
              onClick={() => fetchPaginatedPhysicalInventories()}
              title="Refresh table"
              className="inline-flex items-center px-3 py-2 border border-gray-200 rounded-md bg-white hover:bg-gray-50 text-sm text-gray-700 cursor-pointer"
            >
              <FaSyncAlt className="mr-2" />
              Refresh
            </button>,
            <button
              key="add-count"
              onClick={handleOpenCreateModal}
              className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <FaPlus />
              <span>New Count</span>
            </button>,
          ].filter(Boolean) as React.ReactElement[]
        }
        filters={
          <HeaderFilters
            filters={{
              search: searchTerm,
              category: categoryFilter,
              type: typeFilter,
              date_from: dateFrom,
              date_to: dateTo,
            }}
            onFiltersChange={handleFiltersChange}
            onApplyFilters={handleApplyFilters}
            onReset={handleResetFilters}
            filterConfigs={[
              {
                key: "category",
                type: "select",
                label: "Category",
                placeholder: "All Categories",
                options: Object.entries(CategoryBottleClient).map(([_, value]) => ({
                  label: value,
                  value: value,
                })),
              },
              {
                key: "type",
                type: "select",
                label: "Type",
                placeholder: "All Types",
                options: Object.entries(TypeBottleClient).map(([_, value]) => ({
                  label: value,
                  value: value,
                })),
              },
              {
                key: "date_from",
                type: "date",
                label: "From Date",
              },
              {
                key: "date_to",
                type: "date",
                label: "To Date",
              },
            ]}
            searchConfig={{
              key: "search",
              placeholder: "Search by bottle name, brand...",
              icon: <FaSearch />,
            }}
            loading={loading}
            applyOnChange={false}
          />
        }
      />

      {/* Totals Info Bar */}
      {physicalInventories.length > 0 && (
        <div className="mb-4 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Showing {physicalInventories.length} of {pagination.totalItems} records
          </span>
          <div className="flex gap-4 text-sm">
            <span className="text-gray-600">
              Total Quantity: <span className="font-semibold text-gray-900">{totalQuantity}</span>
            </span>
            <span className="text-gray-600">
              Total Cost: <span className="font-semibold text-gray-900">${totalCost.toFixed(2)}</span>
            </span>
          </div>
        </div>
      )}

      {/* Data Table */}
      <DataTable
        data={physicalInventories}
        columns={columns}
        pagination={pagination}
        loading={loading}
        error={error || undefined}
        onPageChange={handlePageChange}
        emptyStateMessage="No physical inventory records found"
        showViewToggle={false}
        initialViewMode="list"
        actions={[
          {
            label: "Edit Count",
            onClick: (item: PhysicalInventory) => handleOpenEditModal(item),
            icon: FaEdit,
          },
          {
            label: "Delete",
            onClick: (item: PhysicalInventory) => handleDeleteClick(item.id),
            icon: FaTrash,
          },
        ]}
      />

      {/* Form Modal */}
      <PhysicalInventoryFormModal
        open={isFormModalOpen}
        onClose={handleCloseFormModal}
        onSuccess={handleFormSuccess}
        editingInventory={editingInventory}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Physical Inventory"
        message="Are you sure you want to delete this physical inventory record? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onClose={handleCancelDelete}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={loading}
      />
    </div>
  );
}
