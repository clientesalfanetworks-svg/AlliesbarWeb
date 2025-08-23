import { useEffect, useState, useCallback } from "react";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { FaPlus, FaWineBottle, FaSync, FaFileImport } from "react-icons/fa";
import CreateBottleForm from "@/components/bottles/CreateBottleForm";
import ImportCsvModal from "@/components/bottles/ImportCsvModal";
import BottleCard from "@/components/ui/BottleCard";
import DataTable from "@/components/ui/tables/DataTable";
import BottleFilters from "@/components/bottles/BottleFilters"; 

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
  const [filters, setFilters] = useState<Record<string, any> | undefined>(undefined);

  // refresh page 1 with current filters
  const reloadPage = useCallback(async (page = 1, limit?: number) => {
    setIsRefreshing(true);
    await refreshData({ page, limit, filters, activatePaginated: true });
    setIsRefreshing(false);
  }, [refreshData, filters]);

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
    await refreshData({ page: 1, limit: pagination?.itemsPerPage ?? 20, filters: appliedFilters, activatePaginated: true });
  };

  const handleResetFilters = async () => {
    setFilters(undefined);
    await refreshData({ page: 1, limit: pagination?.itemsPerPage ?? 20, activatePaginated: true });
  };

  // DataTable summary
  const summaryData = [
    { title: "Page", value: pagination?.currentPage ?? 1 },
    { title: "Total", value: pagination?.totalItems ?? bottles.length },
  ];

  // render grid item with BottleCard (keeps preview image behavior)
  const renderGridItem = (item: any) => (
    <div key={item.id}>
      <BottleCard bottle={item} />
    </div>
  );

  // columns for list view
  const columns = [
    { key: "id", title: "ID" },
    { key: "name", title: "Name" },
    { key: "brand", title: "Brand" },
    { key: "category", title: "Category" },
    { key: "type", title: "Type" },
    { key: "barcode", title: "Barcode" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 sm:mb-8 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FaWineBottle className="text-primary-600 text-2xl" />
              <h1 className="text-2xl font-bold text-gray-800">Bottle Catalog</h1>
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
            <BottleFilters onApply={handleApplyFilters} onReset={handleResetFilters} initialFilters={filters} />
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

      <CreateBottleForm isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
      <ImportCsvModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
    </div>
  );
};

export default Catalog;