import { useEffect, useState, useCallback } from "react";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import {
  FaPlus,
  FaWineBottle,
  FaSync,
  FaFileImport,
  FaEye,
  FaEdit,
} from "react-icons/fa";
import CreateBottleForm from "@/components/bottles/CreateBottleForm";
import ImportCsvModal from "@/components/bottles/ImportCsvModal";
import BottleCard from "@/components/ui/BottleCard";
import DataTable from "@/components/ui/tables/DataTable";
import BottleFilters from "@/components/bottles/BottleFilters";
import BottleDetailModal from "@/components/bottles/BottleDetails";
import { Toast } from "@/components/ui/Toast";
import ImageView from "@/components/ui/ImageView";
import { RiFileExcel2Fill } from "react-icons/ri";
import { useCsvTemplate } from "@/hooks/useCsvTemplate";

const Catalog = () => {
  const {
    bottles,
    loading,
    error,
    successMessage,
    refreshData,
    clearMessages,
    pagination,
  } = useBottlesCatalog();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filters, setFilters] = useState<Record<string, any> | undefined>(
    undefined
  );
  const [selectedBottle, setSelectedBottle] = useState<any | null>(null);
  const [editBottle, setEditBottle] = useState<any | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: string } | null>(
    null
  );

  // refresh page 1 with current filters
  const reloadPage = useCallback(
    async (page = 1, limit?: number) => {
      setIsRefreshing(true);
      await refreshData({ page, limit, filters, activatePaginated: true });
      setIsRefreshing(false);
    },
    [refreshData, filters]
  );

  const downloadTemplate = useCsvTemplate();

  useEffect(() => {
    // initial load - server handles pagination
    refreshData({ page: 1, limit: 20, activatePaginated: true });
  }, [refreshData]);

  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => clearMessages(), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error, clearMessages]);

  // on page change from DataTable
  const handlePageChange = async (page: number) => {
    await reloadPage(page);
  };

  // when filters are applied from CatalogFilters
  const handleApplyFilters = async (appliedFilters: Record<string, any>) => {
    setFilters(appliedFilters);
    await refreshData({
      page: 1,
      limit: pagination?.itemsPerPage ?? 20,
      filters: appliedFilters,
      activatePaginated: true,
    });
  };

  const handleResetFilters = async () => {
    setFilters(undefined);
    await refreshData({
      page: 1,
      limit: pagination?.itemsPerPage ?? 20,
      activatePaginated: true,
    });
  };

  // DataTable summary
  const summaryData = [
    { title: "Page", value: pagination?.currentPage ?? 1 },
    { title: "Total", value: pagination?.totalItems ?? bottles.length },
  ];

  // render grid item with BottleCard (keeps preview image behavior)
  const renderGridItem = (item: any) => (
    <div key={item.id} className="relative">
      <BottleCard bottle={item} />
      <button
        className="absolute top-2 right-2 bg-white/80 hover:bg-accent text-accent hover:text-white rounded-full p-2 shadow transition"
        title="View details"
        onClick={() => setSelectedBottle(item)}
      >
        <FaEye size={18} />
      </button>
      <button
        className="absolute top-2 right-10 bg-white/80 hover:bg-accent text-accent hover:text-white rounded-full p-2 shadow transition"
        title="Edit bottle"
        onClick={() => handleEditBottle(item)}
      >
        <FaEdit size={18} />
      </button>
    </div>
  );

  // columns for list view
  const columns = [
    {
      key: "id",
      title: "ID",
      width: "60px",
    },
    {
      key: "bottle",
      title: "Bottle",
      render: (item: any) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            <ImageView
              key={`catalog-table-${item.id}-${item.photo}`}
              src={item.photo ?? null}
              alt={item.name ?? "Bottle"}
              className="h-10 w-10 rounded-full object-cover border border-gray-200"
              isBottle
            />
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {item.name || "Unknown Bottle"}
            </div>
            <div className="text-xs text-gray-500">
              {item.brand || "No brand"}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      title: "Category",
      render: (item: any) => (
        <span className="px-2 py-1 rounded bg-green-100 text-green-800 text-xs font-bold uppercase">
          {item.category}
        </span>
      ),
    },
    {
      key: "type",
      title: "Type",
      render: (item: any) => (
        <span className="px-2 py-1 rounded bg-purple-100 text-purple-800 text-xs font-bold uppercase">
          {item.type}
        </span>
      ),
    },
    {
      key: "barcode",
      title: "Barcode",
      render: (item: any) => (
        <span className="text-gray-500 text-xs">
          {item.barcode || <span className="italic text-gray-400">N/A</span>}
        </span>
      ),
    },
    {
      key: "actions",
      title: "",
      render: (item: any) => (
        <div className="flex space-x-2">
          <button
            className="text-accent hover:bg-accent/10 p-2 rounded transition"
            title="View details"
            onClick={() => setSelectedBottle(item)}
          >
            <FaEye size={18} />
          </button>
          <button
            className="text-accent hover:bg-accent/10 p-2 rounded transition"
            title="Edit bottle"
            onClick={() => handleEditBottle(item)}
          >
            <FaEdit size={18} />
          </button>
        </div>
      ),
      width: "100px",
    },
  ];

  // Abrir modal en modo edición
  const handleEditBottle = (bottle: any) => {
    setEditBottle(bottle);
    setIsCreateModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 sm:mb-8 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FaWineBottle className="text-primary-600 text-2xl" />
              <h1 className="text-2xl font-bold text-gray-800">
                Bottle Catalog
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => reloadPage(1)}
                disabled={isRefreshing}
                className="flex items-center space-x-2 px-3 py-2 rounded-md bg-white border border-gray-200 hover:bg-gray-50 text-sm"
              >
                <FaSync className={`${isRefreshing ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <button
                key="download-template"
                onClick={() => downloadTemplate()}
                title="Download CSV template"
                className="bg-green-600 hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                {/* icon reuse */}
                <RiFileExcel2Fill className="mr-2" />
                Template
              </button>
              ,
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="flex items-center space-x-2 px-3 py-2 rounded-md bg-white border border-gray-200 hover:bg-gray-50 text-sm"
              >
                <FaFileImport />
                <span>Import CSV</span>
              </button>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center space-x-2 px-3 py-2 rounded-md bg-accent text-white hover:bg-accent-dark text-sm"
              >
                <FaPlus />
                <span>New Bottle</span>
              </button>
            </div>
          </div>

          <div className="mb-4">
            <BottleFilters
              onApply={handleApplyFilters}
              onReset={handleResetFilters}
              initialFilters={filters}
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
              {error}
            </div>
          )}

          <DataTable
            data={bottles}
            columns={columns}
            pagination={pagination}
            loading={loading}
            onPageChange={handlePageChange}
            renderGridItem={renderGridItem}
            actionColumn={false}
            initialViewMode="grid"
            summaryData={summaryData}
            emptyStateMessage="No bottles found"
          />
        </div>
      </div>

      <CreateBottleForm
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditBottle(null);
        }}
        onSuccess={() => {
          setToast({
            message: "¡Botella actualizada con éxito!",
            type: "success",
          });
          setIsCreateModalOpen(false);
          setEditBottle(null);
          reloadPage(); // Opcional: refresca la tabla
        }}
        initialValues={editBottle}
        editMode={!!editBottle}
      />
      <ImportCsvModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
      <BottleDetailModal
        isOpen={!!selectedBottle}
        onClose={() => setSelectedBottle(null)}
        bottle={selectedBottle}
      />
      {toast && (
        <Toast
          message={toast.message}
          type={
            toast.type === "success" ||
            toast.type === "error" ||
            toast.type === "info" ||
            toast.type === "warning"
              ? toast.type
              : undefined
          }
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Catalog;
