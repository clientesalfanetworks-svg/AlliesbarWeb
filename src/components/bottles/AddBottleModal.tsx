import React from "react";
import {
  FaKeyboard,
  FaSearch,
  FaArrowLeft,
  FaArrowRight,
  FaWineBottle,
  FaQrcode,
  FaCamera,
  FaSpinner,
} from "react-icons/fa";
import AddBottleDetailsModal from "../inventory/AddBottleDetailsModal";
import { Toast } from "@/components/ui/Toast";
import { useAddBottleModal } from "@/hooks/useAddBottleModal";
import QrScannerModal from "@/components/ui/QrScanner";
import PhotoQrScannerModal from "@/components/ui/PhotoQrScannerModal";
import { inventoryLabelExportService } from "@/services/inventoryLabelExportService";
import { inventoryLabelService } from "@/services/inventoryLabelService";

interface AddBottleModalProps {
  open: boolean;
  onClose: () => void;
  onBottleSelected?: (bottleId: string) => void;
  stations: any[];
}

export function AddBottleModal({
  open,
  onClose,
  stations,
}: AddBottleModalProps) {
  const {
    mode,
    searchTerm,
    setSearchTerm,
    selectedBottleId,
    showAlert,
    currentStep,
    setCurrentStep,
    confirmationData,
    showSuccess,
    setShowSuccess,
    totalSteps,
    modalContentRef,
    detailsOpen,
    setDetailsOpen,
    manualSectionRef,
    filteredBottles,
    handleManualClick,
    handleQRClick,
    handlePhotoClick,
    handleBottleSelect,
    handleNextStep,
    handlePreviousStep,
    handleDetailsNext,
    handleConfirmAndSave,
    resetAndClose,
    loading,
    qrScannerOpen,
    handleQrScanResult,
    handleQrScannerClose,
    photoScannerOpen,
    handlePhotoScanResult,
    handlePhotoScannerClose,
    searchLoading,
  } = useAddBottleModal(open, onClose);
  // NUEVO: Estado para controlar el modal de impresión y los IDs de inventario recién creados
  const [printModalOpen, setPrintModalOpen] = React.useState(false);
  const [createdInventoryIds, setCreatedInventoryIds] = React.useState<
    number[]
  >([]);
  const [labelsToPrint, setLabelsToPrint] = React.useState<any[]>([]);
  const [labelsLoading, setLabelsLoading] = React.useState(false);
  const [showToast, setShowToast] = React.useState(false);

  // --- NUEVO: buscar estación "Main Store" (case-insensitive)
  const mainStoreStation = React.useMemo(() => {
    if (!stations || stations.length === 0) return undefined;
    const target = stations.find((s) => {
      return (
        typeof s.name === "string" &&
        s.name.trim().toLowerCase() === "main storage"
      );
    });
    if (target) return target;
    // fallback: contains "main store"
    return stations.find(
      (s) =>
        typeof s.name === "string" &&
        s.name.trim().toLowerCase().includes("main storage"),
    );
  }, [stations]);

  React.useEffect(() => {
    if (mode === "manual" && manualSectionRef.current) {
      manualSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [mode]);

  // Modifica handleConfirmAndSave para guardar los IDs y mostrar el modal de impresión
  const handleConfirmAndSaveWithPrint = async () => {
    const createdInventories = await handleConfirmAndSave();
    let ids: number[] = [];
    if (Array.isArray(createdInventories)) {
      ids = createdInventories.map((inv) => inv.id);
    } else if (createdInventories && createdInventories.id) {
      ids = [createdInventories.id];
    }
    if (ids.length > 0) {
      setCreatedInventoryIds(ids);
      setShowToast(true);
      setLabelsLoading(true);
      try {
        // Usa el servicio directamente para obtener los datos de las etiquetas
        const labelPromises = ids.map((id) =>
          inventoryLabelService.getInventoryLabelById(id),
        );
        const labels = await Promise.all(labelPromises);
        // @ts-ignore
        window._debug_labels = labels;
        setLabelsToPrint(labels);
      } catch (err) {
        setLabelsToPrint([]);
      }
      setLabelsLoading(false);
      setPrintModalOpen(true);
    }
  };

  if (!open && !showSuccess) return null;

  return (
    <>
      {/* QR Scanner Modal */}
      <QrScannerModal
        open={qrScannerOpen}
        onClose={handleQrScannerClose}
        onResult={handleQrScanResult}
      />
      {/* Photo QR Scanner Modal */}
      <PhotoQrScannerModal
        open={photoScannerOpen}
        onClose={handlePhotoScannerClose}
        onResult={handlePhotoScanResult}
      />
      {open && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh] relative">
            {showSuccess && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50">
                <Toast
                  type="success"
                  message="Inventory created successfully!"
                  onClose={() => setShowSuccess(false)}
                  duration={2000}
                />
              </div>
            )}
            {/* Header */}
            <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
              <h3 className="text-lg font-bold flex items-center">
                <FaWineBottle className="mr-2" />
                Add Bottle to Inventory
              </h3>
              <button
                onClick={resetAndClose}
                className="text-white hover:text-gray-200 transition-colors"
              >
                &times;
              </button>
            </div>
            {/* Step indicator */}
            <div className="px-6 pt-4 pb-0 sticky top-[52px] bg-white z-10 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}
                  >
                    1
                  </span>
                  <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out"
                      style={{ width: `${currentStep > 1 ? "100%" : "0%"}` }}
                    ></div>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}
                  >
                    2
                  </span>
                  <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out"
                      style={{ width: `${currentStep > 2 ? "100%" : "0%"}` }}
                    ></div>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 3 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}
                  >
                    3
                  </span>
                </div>
                <div className="text-sm text-gray-500 font-medium">
                  Step {currentStep} of {totalSteps}
                </div>
              </div>
            </div>
            {/* Scrollable content */}
            <div
              ref={modalContentRef}
              className="overflow-y-auto p-6 flex-grow relative"
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: "#cbd5e0 #f7fafc",
              }}
            >
              {/* Step 1: Bottle selection */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="border-l-4 border-[#092360] pl-3 mb-6">
                    <h4 className="font-semibold text-[#092360] text-lg">
                      Select Bottle
                    </h4>
                    <p className="text-sm text-gray-500">
                      Search and select the bottle to add
                    </p>
                  </div>
                  <button
                    className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all${mode === "qr" ? " ring-2 ring-amber-400" : ""}`}
                    onClick={handleQRClick}
                  >
                    <FaQrcode className="text-xl" />
                    <div className="text-left">
                      <div className="font-semibold">Scan QR</div>
                      <div className="text-xs text-white/80">
                        Automatic camera scan
                      </div>
                    </div>
                  </button>
                  <button
                    className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all${mode === "photo" ? " ring-2 ring-amber-400" : ""}`}
                    onClick={handlePhotoClick}
                  >
                    <FaCamera className="text-xl" />
                    <div className="text-left">
                      <div className="font-semibold">Capture by Photo</div>
                      <div className="text-xs text-white/80">
                        Take a photo of the barcode
                      </div>
                    </div>
                  </button>
                  <button
                    className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all${mode === "manual" ? " ring-2 ring-amber-400" : ""}`}
                    onClick={handleManualClick}
                  >
                    <FaKeyboard className="text-xl" />
                    <div className="text-left">
                      <div className="font-semibold">Manual Entry</div>
                      <div className="text-xs text-white/80">
                        Search bottle by ID, name or brand
                      </div>
                    </div>
                  </button>
                  {mode === "manual" && (
                    <div className="mt-4" ref={manualSectionRef}>
                      <label className="block text-sm font-medium text-navy-700 mb-1">
                        Search and select bottle
                      </label>
                      <div className="relative mb-2">
                        <span className="absolute left-3 top-2.5 text-gray-400">
                          {searchLoading ? (
                            <FaSpinner className="animate-spin" />
                          ) : (
                            <FaSearch />
                          )}
                        </span>
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search by ID, name or brand..."
                          className="pl-9 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>

                      <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md">
                        {searchLoading ? (
                          <div className="flex justify-center items-center py-4 text-gray-400">
                            <FaSpinner className="animate-spin mr-2" />
                            Searching bottles...
                          </div>
                        ) : filteredBottles.length === 0 ? (
                          <div className="p-2 text-gray-400 text-sm">
                            {searchTerm.length > 0
                              ? "No bottles found for your search"
                              : "Type to search for bottles"}
                          </div>
                        ) : (
                          filteredBottles.map((bottle) => (
                            <button
                              key={bottle.id}
                              className={`w-full text-left px-3 py-2 hover:bg-navy-50 ${
                                selectedBottleId === String(bottle.id)
                                  ? "bg-amber-100 font-bold"
                                  : ""
                              }`}
                              onClick={() =>
                                handleBottleSelect(String(bottle.id) || "")
                              }
                            >
                              <div className="flex flex-col">
                                <span>
                                  {bottle.name} - {bottle.brand}
                                </span>
                                {bottle.id && (
                                  <span className="text-xs text-gray-500">
                                    ID: {bottle.id}
                                  </span>
                                )}
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      {showAlert && selectedBottleId && (
                        <div className="mt-2 p-2 bg-green-100 text-green-800 rounded text-sm font-medium">
                          Bottle selected!
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              {/* Step 2: Details modal (rendered as overlay) */}
              {currentStep === 2 && detailsOpen && selectedBottleId && (
                <AddBottleDetailsModal
                  open={detailsOpen}
                  onClose={handlePreviousStep}
                  idBottle={selectedBottleId}
                  // si existe Main Storage, pasar solo esa estación para forzar selección
                  stations={mainStoreStation ? [mainStoreStation] : stations}
                  onNext={handleDetailsNext}
                  // asegurar que initialData tenga id_station por defecto al id de Main Storage
                  initialData={{
                    ...(confirmationData || {}),
                    id_station:
                      confirmationData?.id_station ?? mainStoreStation?.id,
                  }}
                  // indicamos que la estación está bloqueada (gris y no selectable)
                  lockedStation={!!mainStoreStation}
                  lockedStationId={mainStoreStation?.id}
                />
              )}
              {/* Step 3: Confirmación/resumen */}
              {currentStep === 3 && confirmationData && (
                <div className="space-y-6">
                  <div className="border-l-4 border-[#092360] pl-3 mb-6">
                    <h4 className="font-semibold text-[#092360] text-lg">
                      Confirm Details
                    </h4>
                    <p className="text-sm text-gray-500">
                      Review the information before saving
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="mb-2">
                      <strong>Bottle ID:</strong> {confirmationData.id_bottle}
                    </div>
                    <div className="mb-2">
                      <strong>Station:</strong>{" "}
                      {stations.find(
                        (s) => s.id === confirmationData.id_station,
                      )?.name || confirmationData.id_station}
                    </div>
                    <div className="mb-2">
                      <strong>Quantity:</strong> {confirmationData.quantity}
                    </div>
                    <div className="mb-2">
                      <strong>Sale Price:</strong> $
                      {confirmationData.sale_price}
                    </div>
                    <div className="mb-2">
                      <strong>Cost:</strong> ${confirmationData.cost}
                    </div>
                  </div>
                  <button
                    onClick={handleConfirmAndSaveWithPrint}
                    disabled={loading}
                    className="w-full bg-navy-700 hover:bg-navy-800 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors min-w-[160px] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? "Saving..." : "Confirm and Save"}
                  </button>
                </div>
              )}
            </div>
            {/* Sticky footer navigation */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between sticky bottom-0">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep === 3) {
                      setCurrentStep(2);
                      setDetailsOpen(true);
                    } else {
                      handlePreviousStep();
                    }
                  }}
                  className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center"
                >
                  <FaArrowLeft className="mr-2" />
                  Back
                </button>
              ) : (
                <div></div>
              )}
              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className={`bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center ${!selectedBottleId ? "opacity-60 cursor-not-allowed" : ""}`}
                  disabled={!selectedBottleId}
                >
                  Next
                  <FaArrowRight className="ml-2" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}
      {/* Modal de impresión de etiquetas */}
      {printModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold mb-2">Print label?</h3>
            <p className="mb-4 text-gray-600">
              Do you want to print the label
              {createdInventoryIds.length > 1 ? "s" : ""} for the newly created
              inventory?
            </p>
            {labelsLoading ? (
              <div className="mb-4 text-center text-gray-500">
                Loading labels...
              </div>
            ) : labelsToPrint.filter((l) => l && l.inventory).length ===
              createdInventoryIds.length ? (
              <div className="flex flex-col gap-2 mb-4">
                <button
                  className="px-4 py-2 rounded bg-navy-700 text-white hover:bg-navy-800 cursor-pointer font-semibold"
                  onClick={() => {
                    inventoryLabelExportService.printLabels(
                      labelsToPrint.filter((l) => l && l.inventory),
                    );
                    setPrintModalOpen(false);
                    resetAndClose();
                  }}
                >
                  Print
                </button>
              </div>
            ) : (
              <div className="mb-4 text-center text-red-500">
                Could not load all labels.
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
                onClick={() => {
                  setPrintModalOpen(false);
                  resetAndClose();
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AddBottleModal;
