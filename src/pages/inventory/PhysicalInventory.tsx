import { useEffect, useState, useRef } from "react";
import { FaPlus, FaTrash, FaSearch, FaSyncAlt, FaCalendar, FaClock, FaWineBottle, FaUser, FaCheckCircle, FaDownload } from "react-icons/fa";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import { useStations } from "@/context/StationContext";
import type { PhysicalInventory } from "@/core/models/physicalInventory";
import { Toast } from "@/components/ui/Toast";
import PhysicalInventoryFormModal from "@/components/inventory/PhysicalInventoryFormModal";
import PhysicalInventoryDetailsModal from "@/components/inventory/PhysicalInventoryDetailsModal";
import { CategoryBottleClient, TypeBottleClient } from "@/core/models/bottle";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Header from "@/components/ui/Header";
import HeaderFilters from "@/components/ui/HeaderFilter";
import { exportToPdf } from '@/lib/utils/reports/pdf';
import { useUserData } from '@/hooks/useUserData';

// Helper function to format date without timezone issues
const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  // Split the date string (YYYY-MM-DD) and create date in local timezone
  const [year, month, day] = dateString.split('T')[0].split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  return date.toLocaleDateString();
};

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
    updatePhysicalInventory,
    clearMessages,
  } = usePhysicalInventories();

  const { stations, fetchStations } = useStations();
  const { getLogo, getDisplayName } = useUserData();

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [inventoryToDelete, setInventoryToDelete] = useState<number | null>(null);

  // Details modal state
  const [selectedInventoryForDetails, setSelectedInventoryForDetails] = useState<PhysicalInventory | null>(null);

  // Local filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [stationFilter, setStationFilter] = useState<number | undefined>(undefined);
  const [baselineFilter, setBaselineFilter] = useState<boolean | undefined>(undefined);

  // Ref to control initial load
  const initialLoadDone = useRef(false);
  const prevFiltersRef = useRef<string>("");

  // Load stations on mount
  useEffect(() => {
    fetchStations().catch(err => console.error("Error loading stations:", err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      id_station: currentFilters.id_station,
      is_baseline: currentFilters.is_baseline,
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
  }, [currentFilters.page, currentFilters.limit, currentFilters.search, currentFilters.category, currentFilters.type, currentFilters.date_from, currentFilters.date_to, currentFilters.id_station, currentFilters.is_baseline]);

  // Apply filters
  const handleApplyFilters = () => {
    updateFilters({
      search: searchTerm || undefined,
      category: categoryFilter || undefined,
      type: typeFilter || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      id_station: stationFilter,
      is_baseline: baselineFilter,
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
    setStationFilter(undefined);
    setBaselineFilter(undefined);
    updateFilters({
      search: undefined,
      category: undefined,
      type: undefined,
      date_from: undefined,
      date_to: undefined,
      id_station: undefined,
      is_baseline: undefined,
      page: 1,
    });
  };

  // Open create modal
  const handleOpenCreateModal = () => {
    setIsFormModalOpen(true);
  };

  // Close form modal
  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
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

  // Handle filters change
  const handleFiltersChange = (newFilters: any) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.category !== undefined) setCategoryFilter(newFilters.category);
    if (newFilters.type !== undefined) setTypeFilter(newFilters.type);
    if (newFilters.date_from !== undefined) setDateFrom(newFilters.date_from);
    if (newFilters.date_to !== undefined) setDateTo(newFilters.date_to);
    if (newFilters.id_station !== undefined) setStationFilter(newFilters.id_station);
    if ('is_baseline' in newFilters) setBaselineFilter(newFilters.is_baseline);
  };

  // Open details modal
  const handleOpenDetailsModal = (inventory: PhysicalInventory) => {
    setSelectedInventoryForDetails(inventory);
  };

  // Close details modal
  const handleCloseDetailsModal = () => {
    setSelectedInventoryForDetails(null);
  };

  // Handle edit from details modal
  const handleUpdateFromDetails = async (updatedInventory: PhysicalInventory) => {
    if (!updatedInventory.id) return;
    
    try {
      // Limpiar formato de fecha - remover T00:00:00.000Z si existe
      let cleanDate = updatedInventory.date;
      if (cleanDate.includes('T')) {
        cleanDate = cleanDate.split('T')[0];
      }
      
      await updatePhysicalInventory(updatedInventory.id, {
        name: updatedInventory.name,
        date: cleanDate,
        time: updatedInventory.time,
        is_baseline: updatedInventory.is_baseline,
        details: updatedInventory.details?.map(d => ({
          id_bottle: d.id_bottle,
          quantity: d.quantity,
          cost: d.cost,
        })) || [],
      });
      fetchPaginatedPhysicalInventories();
    } catch (err) {
      console.error("Error updating physical inventory:", err);
    }
  };

  // Handle delete from details modal
  const handleDeleteFromDetails = async (id: number) => {
    try {
      await deletePhysicalInventory(id);
      fetchPaginatedPhysicalInventories();
    } catch (err) {
      console.error("Error deleting physical inventory:", err);
    }
  };

  // Calculate totals for an inventory
  const calculateInventoryTotals = (inventory: PhysicalInventory) => {
    // Con las nuevas interfaces, usamos summary y _count del backend
    // en lugar de calcular desde details (que no vienen en la lista general)
    return {
      totalQuantity: inventory.summary?.totalQuantity || 0,
      totalCost: inventory.summary?.totalCost || 0,
      itemCount: inventory._count?.details || 0,
    };
  };

  // Quick download PDF from card
  const handleQuickDownloadPdf = async (e: React.MouseEvent, inventory: PhysicalInventory) => {
    e.stopPropagation(); // Evitar que abra el modal
    try {
      // Cargar TODOS los datos del inventario físico
      const response = await fetchPaginatedPhysicalInventories({ 
        id: inventory.id,
        activatePaginated: false // false trae todos los detalles sin paginar
      });
      
      if (response.items && response.items.length > 0) {
        const fullInventory = response.items[0];
        
        // Mapear datos al formato esperado por el PDF
        const pdfData = fullInventory.details?.map((detail: any) => ({
          "Bottle": detail.bottle?.name || "N/A",
          "Brand": detail.bottle?.brand || "N/A",
          "Category": detail.bottle?.category || "N/A",
          "Type": detail.bottle?.type || "N/A",
          "Quantity": detail.quantity || 0,
          "Unit Cost": detail.cost != null ? `$${detail.cost.toFixed(2)}` : "-",
          "Total Cost": detail.total_cost != null ? `$${detail.total_cost.toFixed(2)}` : "-",
        })) || [];
        
        // Calcular totales
        const totalQuantity = fullInventory.details?.reduce((sum: number, d: any) => sum + d.quantity, 0) || 0;
        const totalCost = fullInventory.details?.reduce((sum: number, d: any) => sum + (d.total_cost || 0), 0) || 0;
        
        // Información adicional para el encabezado
        const extraHeaderInfo = [
          { label: "Inventory Name:", value: fullInventory.name || "N/A" },
          { label: "Date:", value: formatDate(fullInventory.date) },
          { label: "Time:", value: fullInventory.time || "N/A" },
          { label: "Created by:", value: fullInventory.user?.name || "N/A" },
          { label: "Station:", value: fullInventory.id_station ? (stations.find(s => s.id === fullInventory.id_station)?.type || "Unknown") : "All Stations" },
          { label: "Is Baseline:", value: fullInventory.is_baseline ? "Yes" : "No" },
          { label: "Total Items:", value: fullInventory.details?.length || 0 },
          { label: "Total Quantity:", value: totalQuantity },
          { label: "Total Cost:", value: `$${totalCost.toFixed(2)}` },
        ];
        
        // Generar y descargar PDF con el nombre del inventario
        await exportToPdf(
          pdfData,
          fullInventory.name || "Physical Inventory",
          {
            getLogo,
            getDisplayName,
            groupType: 'general'
          },
          extraHeaderInfo
        );
        
        // Refresh discreto del paginado
        fetchPaginatedPhysicalInventories();
      }
    } catch (err) {
      console.error("Error generando PDF:", err);
    }
  };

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
              id_station: stationFilter,
              is_baseline: baselineFilter,
            }}
            onFiltersChange={handleFiltersChange}
            onApplyFilters={handleApplyFilters}
            onReset={handleResetFilters}
            filterConfigs={[
              {
                key: "id_station",
                type: "select",
                label: "Station",
                placeholder: "All Stations",
                options: [
                  ...stations.map(station => ({
                    label: station.type,
                    value: station.id.toString(),
                  })),
                ],
              },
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
              {
                key: "is_baseline",
                type: "toggle",
                label: "Show Baseline Only",
                description: "Filter to show only baseline inventories",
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
            Showing {physicalInventories.length} of {pagination.totalItems} inventories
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

      {/* Inventories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading && !physicalInventories.length ? (
          <div className="col-span-full text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            <p className="mt-2 text-gray-500">Loading inventories...</p>
          </div>
        ) : physicalInventories.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-lg border border-gray-200">
            <FaWineBottle className="text-6xl mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">No physical inventory records found</p>
          </div>
        ) : (
          physicalInventories.map((inventory) => {
            const totals = calculateInventoryTotals(inventory);

            return (
              <div
                key={inventory.id}
                onClick={() => handleOpenDetailsModal(inventory)}
                className="bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-all cursor-pointer overflow-hidden group"
              >
                {/* Card Header with Baseline Badge */}
                <div className="bg-gradient-to-r from-[#092360] to-[#0d2f7a] px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-white">
                    <FaWineBottle className="text-xl" />
                    <h3 className="font-bold truncate">{inventory.name}</h3>
                  </div>
                  {inventory.is_baseline && (
                    <div className="flex items-center gap-1 bg-amber-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      <FaCheckCircle />
                      <span>Baseline</span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  {/* Date and Time Row */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <FaCalendar className="text-[#092360]" />
                      <span>{formatDate(inventory.date)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <FaClock className="text-purple-600" />
                      <span>{inventory.time}</span>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
                    <div className="text-center">
                      <p className="text-xs text-gray-500 uppercase font-medium mb-1">Items</p>
                      <p className="text-lg font-bold text-[#092360]">{totals.itemCount}</p>
                    </div>
                    <div className="text-center border-x border-gray-100">
                      <p className="text-xs text-gray-500 uppercase font-medium mb-1">Quantity</p>
                      <p className="text-lg font-bold text-gray-900">{totals.totalQuantity}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500 uppercase font-medium mb-1">Total</p>
                      <p className="text-lg font-bold text-green-600">${totals.totalCost.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* User Info */}
                  {inventory.user && (
                    <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      <FaUser className="text-gray-400" />
                      <span>Created by {inventory.user.name || inventory.user.email}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer with Actions */}
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex justify-end gap-2">
                  <button
                    onClick={(e) => handleQuickDownloadPdf(e, inventory)}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                    title="Download PDF report"
                  >
                    <FaDownload />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(inventory.id);
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete inventory"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-4 flex justify-center">
          <nav className="inline-flex rounded-md shadow-sm -space-x-px">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                  page === pagination.currentPage
                    ? "z-10 bg-accent border-accent text-white"
                    : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </nav>
        </div>
      )}

      {/* Form Modal */}
      <PhysicalInventoryFormModal
        open={isFormModalOpen}
        onClose={handleCloseFormModal}
        onSuccess={handleFormSuccess}
      />

      {/* Details Modal */}
      <PhysicalInventoryDetailsModal
        open={!!selectedInventoryForDetails}
        onClose={handleCloseDetailsModal}
        inventory={selectedInventoryForDetails}
        onUpdate={handleUpdateFromDetails}
        onDelete={handleDeleteFromDetails}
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
