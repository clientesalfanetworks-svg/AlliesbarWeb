import React, { useState } from "react";
import { useBottleLabelManager } from "@/hooks/useBottleLabelManager";
import BottleLabelHeader from "./BottleLabelHeader";
import BottleLabelSearch from "./BottleLabelSearch";
import BottleLabelDetailModal from "./BottleLabelDetailModal";
import ExportLabelsButton from "./ExportLabelsButton";
import { FaBarcode, FaSync, FaEye, FaEdit } from "react-icons/fa";
import type { BottleLabel } from "@/core/models/labelBottle";
import Loader from "../ui/Loader";
import UpcLookupModal from "./UpcLookupModal";
import { Toast } from "../ui/Toast";
import DataTable from "@/components/ui/tables/DataTable";
import EditBottleForm from "@/components/bottles/EditBottleForm";

const BottleLabelManager: React.FC = () => {
  const manager = useBottleLabelManager();
  // preferir imagen de QR antes que foto de botella (cubrir mayúsculas y variantes)
  const getPrimaryImage = (item: any) => {
    if (!item) return undefined;

    // 1) campo que suele tener el data URI directo
    if (item.QR && typeof item.QR === "string") return item.QR;

    // 2) campo QRCode (puede ser data-uri o un token/id)
    if (item.QRCode && typeof item.QRCode === "string") {
      if (item.QRCode.startsWith("data:")) return item.QRCode;
      // si QRCode no es data-uri pero existe un campo 'qr' asociado, preferir ese
      if (item.qr && typeof item.qr === "string") return item.qr;
    }

    // 3) variantes en minúscula
    if (item.qr && typeof item.qr === "string") return item.qr;
    if (item.qrImage && typeof item.qrImage === "string") return item.qrImage;
    if (item.qrcode && typeof item.qrcode === "string") return item.qrcode;
    if (item.qr_code && typeof item.qr_code === "string") return item.qr_code;

    // 4) fallback a la foto de la botella
    if (item.QR === undefined && (item.photo || item.bottle?.photo)) {
      return item.photo || item.bottle?.photo;
    }

    return undefined;
  };

  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // State for the modal
  const [selectedLabel, setSelectedLabel] = useState<BottleLabel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpcModalOpen, setIsUpcModalOpen] = useState(false);

  // State for edit modal
  const [editBottle, setEditBottle] = useState<any | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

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


  // Mantener el modal montado incluso si el componente entra en "loading"
  const upcModalElem = (
    <UpcLookupModal
      open={isUpcModalOpen}
      onClose={() => setIsUpcModalOpen(false)}
      onSuccess={() => setToastMessage("PQR sent successfully!")}
    />
  );
  

  // columnas para DataTable (lista)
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
            title="Ver detalle"
          >
            <FaEye />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEditBottle(item);
              setIsEditModalOpen(true);
            }}
            className="text-gray-600 hover:text-gray-800 p-1.5"
            title="Editar"
          >
            <FaEdit />
          </button>
        </div>
      ),
    },
  ];

  // render grid item usado por DataTable cuando viewType === 'grid'
  const renderGridItem = (item: any) => {
    const src = getPrimaryImage(item);
    const alt = item.name || item.bottle?.name || "Label";
    return (
      <div
        key={item.id}
        className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
      >
        {/* Top info (id) */}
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
                <p className="text-xs text-gray-500 uppercase">Cantidad</p>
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
    // mostramos Loader, pero mantenemos montado el modal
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
              Search by UPC
            </button>

            {upcModalElem}
          </div>
        </div>
      </div>

      {/* Search and filters */}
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

      {/* Main content (DataTable) */}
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
            /* Only open details via eye icon. Disable built-in action column. */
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

      {/* Pagination: DataTable controla paginado vía props */}
      <div className="p-4 border-t border-gray-200" />

      {/* Details modal */}
      <BottleLabelDetailModal
        isOpen={isModalOpen}
        onClose={closeModal}
        label={selectedLabel}
      />

      {/* Edit modal */}
      <EditBottleForm
        isOpen={!!editBottle && isEditModalOpen}
        initialValues={editBottle || {}}
        onClose={() => {
          setIsEditModalOpen(false);
          setTimeout(() => setEditBottle(null), 200);
        }}
        loading={false}
        onUpdate={async (id, payload) => {
          // If payload is FormData, send directly; otherwise convert/clean as needed.
          // manager.updateBottle supports passing payload through to client.
          const resp = await manager.updateBottle(Number(id), payload, true);
          await manager.refreshData();
          return resp;
        }}
        onSuccess={() => {
          setToastMessage("Bottle updated");
        }}
      />
    </div>
  );
};

export default BottleLabelManager;