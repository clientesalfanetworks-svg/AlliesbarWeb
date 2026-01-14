import React, { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useBottleLabelManager } from "@/hooks/useBottleLabelManager";
import BottleLabelHeader from "./BottleLabelHeader";
import BottleLabelSearch from "./BottleLabelSearch";
import BottleLabelDetailModal from "./BottleLabelDetailModal";
import ExportLabelsButton from "./ExportLabelsButton";
import { FaBarcode, FaSync, FaEye, FaEdit, FaSpinner, FaPrint } from "react-icons/fa";
import type { BottleLabel } from "@/core/models/labelBottle";
import Loader from "../ui/Loader";
import UpcLookupModal from "./UpcLookupModal";
import { Toast } from "../ui/Toast";
import DataTable from "@/components/ui/tables/DataTable";
import EditBottleForm from "@/components/bottles/EditBottleForm";
import { labelExportService } from "@/services/export/labelExportService";

const BottleLabelManager: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const manager = useBottleLabelManager();
  
  const {
    labels,
    filteredCount,
    totalCount,
    isLoading,
    error,
    refreshData,
    viewType,
    
    // Synchronization states and handler from the hook
    isSynchronizing,
    syncProgress,
    syncToast,
    syncResults,
    synchronizeWithStatus,
    closeSyncToast,
  } = manager;

  const getPrimaryImage = (item: any) => {
    if (!item) return undefined;

    if (item.QR && typeof item.QR === "string") return item.QR;

    if (item.QRCode && typeof item.QRCode === "string") {
      if (item.QRCode.startsWith("data:")) return item.QRCode;
      if (item.qr && typeof item.qr === "string") return item.qr;
    }

    if (item.qr && typeof item.qr === "string") return item.qr;
    if (item.qrImage && typeof item.qrImage === "string") return item.qrImage;
    if (item.qrcode && typeof item.qrcode === "string") return item.qrcode;
    if (item.qr_code && typeof item.qr_code === "string") return item.qr_code;

    if (item.QR === undefined && (item.photo || item.bottle?.photo)) {
      return item.photo || item.bottle?.photo;
    }

    return undefined;
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const handleUpcSuccess = useCallback(() => {
    setToastType('success');
    setToastMessage("UPC lookup successful!");
    refreshData();
  }, [refreshData]);

  const handleUpcError = useCallback((message: string) => {
    setToastType('error');
    setToastMessage(message);
  }, []);

  const [selectedLabel, setSelectedLabel] = useState<BottleLabel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpcModalOpen, setIsUpcModalOpen] = useState(false);

  const [editBottle, setEditBottle] = useState<any | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Auto-sync when URL has ?sync=true
  useEffect(() => {
    const shouldSync = searchParams.get('sync') === 'true';
    if (shouldSync && !isSynchronizing) {
      // Remove the sync parameter from URL to avoid re-triggering
      searchParams.delete('sync');
      setSearchParams(searchParams, { replace: true });
      
      // Start synchronization
      synchronizeWithStatus();
    }
  }, [searchParams, setSearchParams, synchronizeWithStatus, isSynchronizing]);

  const openLabelDetail = (label: BottleLabel) => {
    setSelectedLabel(label);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedLabel(null), 300);
  };

  const upcModalElem = (
    <UpcLookupModal
      open={isUpcModalOpen}
      onClose={() => setIsUpcModalOpen(false)}
      onSuccess={handleUpcSuccess}
      onError={handleUpcError}
    />
  );

  const columns = [
    { key: "id", title: "ID", width: "60px" },
    {
      key: "label",
      title: "Label",
      render: (item: any) => {
        const src = getPrimaryImage(item);
        const alt = item.name || item.bottle?.name || "Label";
        return (
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden">
              {src ? (
                <img src={src} alt={alt} className="h-full w-full object-contain" />
              ) : (
                <FaBarcode className="text-gray-400" />
              )}
            </div>
            <div className="ml-3">
              <div className="text-sm font-medium text-gray-900">
                {item.name || item.bottle?.name || "Unnamed"}
              </div>
              <div className="text-xs text-gray-500">
                {item.brand || item.bottle?.brand || ""}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "quantity",
      title: "Quantity",
      render: (item: any) => (
        <span className="font-bold text-blue-700">
          {item.totalBottles ?? item.bottle?.totalBottles ?? 0}
        </span>
      ),
      width: "90px",
    },
    { key: "category", title: "Category", render: (i: any) => i.category || i.bottle?.category || "—" },
    { key: "size", title: "Size", render: (i: any) => (i.milliliters || i.bottle?.milliliters) ? `${i.milliliters || i.bottle?.milliliters}ml` : "—" },
    { key: "upc", title: "UPC / Barcode", render: (i: any) => i.upc || i.barcode || i.bottle?.barcode || "—" },
    {
      key: "actions",
      title: "",
      width: "96px",
      render: (item: any) => (
        <div className="flex justify-end space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openLabelDetail(item);
            }}
            className="text-accent hover:text-accent-dark p-1.5"
            title="View details"
          >
            <FaEye />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // print single label
              try { labelExportService.printLabels([item]); } catch (err) { console.error(err); }
            }}
            className="text-green-600 hover:text-green-700 p-1.5"
            title="Print label"
            aria-label="Print label"
          >
            <FaPrint />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEditBottle(item);
              setIsEditModalOpen(true);
            }}
            className="text-gray-600 hover:text-gray-800 p-1.5"
            title="Edit"
          >
            <FaEdit />
          </button>
          
        </div>
      ),
    },
  ];

  const renderGridItem = (item: any) => {
    const src = getPrimaryImage(item);
    const alt = item.name || item.bottle?.name || "Label";
    return (
      <div
        key={item.id}
        className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
      >
        <div className="py-2 px-4 bg-gray-50">
          <div className="flex justify-between items-center">
            <span className="font-medium text-sm text-gray-600">{item.category || item.bottle?.category || ''}</span>
            <span className="text-xs text-gray-500">#{item.id}</span>
          </div>
        </div>

        <div className="flex p-4 border-b">
          <div className="w-1/3 flex justify-center items-center">
            <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
              {src ? (
                <img src={src} alt={alt} className="h-full w-full object-contain" />
              ) : (
                <FaBarcode className="text-gray-400 text-3xl" />
              )}
            </div>
          </div>

          <div className="w-2/3 pl-4">
            <h3 className="font-bold text-lg text-gray-800 line-clamp-1">
              {item.name || item.bottle?.name || 'Unnamed'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{item.brand || item.bottle?.brand || ''}</p>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-xs text-gray-500 uppercase">Size</p>
                <p className="font-medium">{(item.milliliters || item.bottle?.milliliters) ? `${item.milliliters || item.bottle?.milliliters}ml` : 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">UPC</p>
                <p className="font-medium truncate">{item.upc || item.barcode || item.bottle?.barcode || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Quantity</p>
                <p className="font-bold text-blue-700">{item.totalBottles ?? item.bottle?.totalBottles ?? 0}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="mt-2 flex justify-end space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditBottle(item);
                setIsEditModalOpen(true);
              }}
              className="flex items-center justify-center bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg p-2 text-sm transition-colors"
              aria-label="Edit bottle"
            >
              <FaEdit />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                try { labelExportService.printLabels([item]); } catch (err) { console.error(err); }
              }}
              className="flex items-center justify-center bg-white border hover:bg-green-50 text-green-600 rounded-lg p-2 text-sm transition-colors"
              aria-label="Print label"
              title="Print label"
            >
              <FaPrint />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openLabelDetail(item);
              }}
              className="flex items-center justify-center bg-accent hover:bg-accent-dark text-white rounded-lg p-2 text-sm transition-colors"
              aria-label="View details"
            >
              <FaEye />
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <>
        <Loader />
        {upcModalElem}
      </>
    );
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
        {upcModalElem}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[9999]">
          <Toast
            message={toastMessage}
            type={toastType}
            duration={1800}
            onClose={() => {
              setToastMessage(null);
              setToastType('info');
            }}
          />
        </div>
      )}

      {/* NUEVA IMPLEMENTACIÓN: alerta flotante con opción de minimizar */}
      {syncToast.visible && (
        <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ease-in-out ${
          isSynchronizing || syncToast.type === 'success' || syncToast.type === 'error' 
            ? 'opacity-100' 
            : 'opacity-0'
        }`}>
          <div className={`rounded-lg shadow-lg overflow-hidden max-w-md ${
            syncToast.type === 'info' ? 'bg-white border border-blue-200' : 
            syncToast.type === 'success' ? 'bg-white border border-green-200' : 
            'bg-white border border-red-200'
          }`}>
            <div className="p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-3">
                  {syncToast.type === 'info' && isSynchronizing && (
                    <FaSpinner className="h-5 w-5 text-blue-600 animate-spin" />
                  )}
                  {syncToast.type === 'success' && (
                    <svg className="h-5 w-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                  {syncToast.type === 'error' && (
                    <svg className="h-5 w-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                
                <div className="flex-1">
                  <p className={`text-sm font-medium ${
                    syncToast.type === 'info' ? 'text-blue-800' : 
                    syncToast.type === 'success' ? 'text-green-800' : 
                    'text-red-800'
                  }`}>
                    {syncToast.message}
                  </p>
                  
                  {isSynchronizing && (
                    <div className="mt-2">
                      <div className="overflow-hidden h-2 text-xs flex rounded bg-blue-100">
                        <div 
                          className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 transition-all duration-300"
                          style={{ width: `${syncProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Results are shown in a grid for better space usage */}
                  {syncResults && syncToast.type === 'success' && (
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-green-700">
                      <div>Created: <span className="font-semibold">{syncResults.created}</span></div>
                      <div>Updated: <span className="font-semibold">{syncResults.updated}</span></div>
                      <div>Unchanged: <span className="font-semibold">{syncResults.unchanged}</span></div>
                      <div>Total: <span className="font-semibold">{syncResults.total}</span></div>
                    </div>
                  )}
                </div>
                
                <div className="ml-3 flex-shrink-0 flex">
                  <button
                    className="bg-white rounded-full p-1 text-gray-400 hover:text-gray-500"
                    onClick={closeSyncToast}
                    aria-label="Close"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Indicador flotante minimizado cuando la sincronización está en progreso pero el toast está cerrado */}
      {isSynchronizing && !syncToast.visible && (
        <button 
          onClick={() => manager.showSyncToast()}
          className="fixed bottom-4 right-4 z-50 bg-blue-600 text-white rounded-full h-10 w-10 flex items-center justify-center shadow-lg hover:bg-blue-700"
          title="Show synchronization status"
        >
          <FaSync className="animate-spin h-4 w-4" />
        </button>
      )}

      <div className="border-b border-gray-200">
        <div className="p-4 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex-1 mb-3 sm:mb-0">
            <BottleLabelHeader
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
              onClick={synchronizeWithStatus}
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
              Search by UPC
            </button>

            {upcModalElem}
          </div>
        </div>
      </div>

      <div className="p-4 border-b border-gray-200">
        <BottleLabelSearch
          searchTerm={manager.searchTerm}
          setSearchTerm={manager.setSearchTerm}
          categoryFilter={manager.categoryFilter}
          setCategoryFilter={(category?: string) => manager.setCategoryFilter(category || '')}
          categories={manager.categories}
          sortOption={String(manager.sortOption)}
          setSortOption={(option?: string) => manager.setSortOption(option as any)}
        />
      </div>

      <div className="p-4">
        {labels.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-gray-500 text-lg">No labels found matching your search criteria.</p>
          </div>
        ) : (
          <DataTable
            data={labels}
            columns={columns}
            pagination={{
              totalItems: totalCount || 0,
              itemsPerPage: manager.itemsPerPage,
              currentPage: manager.currentPage,
              totalPages: manager.totalPages,
              hasNextPage: manager.currentPage < manager.totalPages,
              hasPreviousPage: manager.currentPage > 1,
            }}
            loading={isLoading}
            error={error || undefined}
            onPageChange={(page) => manager.setCurrentPage(page)}
            actionColumn={false}
            initialViewMode={viewType === "grid" ? "grid" : "list"}
            summaryData={[
              { title: "Total", value: totalCount || 0 },
              { title: "Filtered", value: filteredCount || 0 },
            ]}
            renderGridItem={viewType === "grid" ? renderGridItem : undefined}
          />
        )}
      </div>

      <div className="p-4 border-t border-gray-200" />

      <BottleLabelDetailModal
        isOpen={isModalOpen}
        onClose={closeModal}
        label={selectedLabel}
      />

      <EditBottleForm
        isOpen={!!editBottle && isEditModalOpen}
        initialValues={editBottle || {}}
        onClose={() => {
          setIsEditModalOpen(false);
          setTimeout(() => setEditBottle(null), 200);
        }}
        loading={false}
        onUpdate={async (id, payload) => {
          const resp = await manager.updateBottle(Number(id), payload, true);
          await manager.refreshData();
          return resp;
        }}
        onSuccess={() => {
          setToastType('success');
          setToastMessage("Bottle updated successfully");
        }}
      />
    </div>
  );
};

export default BottleLabelManager;