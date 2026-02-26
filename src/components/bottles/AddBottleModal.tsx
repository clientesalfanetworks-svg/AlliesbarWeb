import React from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaWineBottle,
  FaEye,
  FaPlus,
  FaBarcode,
} from "react-icons/fa";
import AddBottleDetailsModal from "../inventory/AddBottleDetailsModal";
import { Toast } from "@/components/ui/Toast";
import { useAddBottleModal } from "@/hooks/useAddBottleModal";
import QrScannerModal from "@/components/ui/QrScanner";
import { inventoryLabelExportService } from "@/services/export/inventoryLabelExportService";
import { inventoryLabelService } from "@/services/inventoryLabelService";
import SupplierSection from "./SupplierSection";
import StationSection from "./StationSection";
import BottleMethodButtons from "./BottleMethodButtons";
import ManualBottleSearch from "./ManualBottleSearch";
import PrintLabelsModal from "./PrintLabelsModal";
import PendingLoadsModal from "./PendingLoadsModal";
import UpcScanner from "../labels/UpcScannerModal";
import BottlePreviewModal from "./BottlePreviewModal";
import UpcLookupModal from "../labels/UpcLookupModal";

interface AddBottleModalProps {
  open: boolean;
  onClose: () => void;
  onBottleSelected?: (bottleId: string) => void;
  stations: any[];
  showQrButton?: boolean; // Nueva prop para controlar la visibilidad del botón QR
}

export function AddBottleModal({
  open,
  onClose,
  stations,
  showQrButton = true, // Por defecto mostrar el botón QR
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
    setConfirmationData,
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
    suppliers,
    suppliersLoading,
    filteredSuppliers,
    selectedSupplierId,
    setSelectedSupplierId,
    selectedStationId,
    invoiceNumber,
    setInvoiceNumber,
    supplierSearchTerm,
    setSupplierSearchTerm,
    showSupplierAlert,
    showStationAlert,
    handleSupplierSelect,
    handleStationSelect,
    canProceedToBottleSelection,
    saveInventoryFromData,
    lastSalePrice,
    lastCost,
    bottlePhotoUrl,
    bottleName,
    showPhotoPreview,
    setShowPhotoPreview,
  } = useAddBottleModal(open, onClose);

  // Estados para múltiples cargas
  const [pendingLoads, setPendingLoads] = React.useState<any[]>([]);
  const [showPendingModal, setShowPendingModal] = React.useState(false);
  const [confirmingLoad, setConfirmingLoad] = React.useState(false);
  const [selectedPendingIndex, setSelectedPendingIndex] = React.useState<number | null>(null);
  
  // Estado para el modal de UPC
  const [showUpcModal, setShowUpcModal] = React.useState(false);

  // Estados existentes para modal de impresión
  const [printModalOpen, setPrintModalOpen] = React.useState(false);
  const [createdInventoryIds, setCreatedInventoryIds] = React.useState<number[]>([]);
  const [labelsToPrint, setLabelsToPrint] = React.useState<any[]>([]);
  const [labelsLoading, setLabelsLoading] = React.useState(false);

  // Resetear estados al cerrar
  const handleReset = () => {
    setSelectedSupplierId("");
    setInvoiceNumber("");
    setSupplierSearchTerm("");
    setPendingLoads([]);
    setShowPendingModal(false);
    resetAndClose();
  };

  // Agregar carga actual a pendientes y preparar para nueva carga
  const handleAddAnotherLoad = () => {
    if (!confirmationData) return;

    const currentLoad = {
      ...confirmationData,
      id_supplier: selectedSupplierId,
      invoice_number: invoiceNumber,
      name: bottleName, // Agregar el nombre de la botella
    };

    setPendingLoads(prev => [...prev, currentLoad]);
    
    // Resetear para nueva selección (mantener supplier/invoice)
    setConfirmationData(null);
    setDetailsOpen(false);
    setCurrentStep(1);
  };

  // Confirmar una carga individual desde el modal de pendientes
  const handleConfirmSingleLoad = async (index: number) => {
    const loadToConfirm = pendingLoads[index];
    if (!loadToConfirm) return;

    setConfirmingLoad(true);
    try {
      const result = await saveInventoryFromData(loadToConfirm);
      let ids: number[] = [];

      if (Array.isArray(result)) {
        ids = result.map((inv: any) => inv.id);
      } else if (result && "id" in result) {
        ids = [result.id];
      } else if (result && "inventories" in result && Array.isArray((result as any).inventories)) {
        ids = (result as any).inventories.map((inv: any) => inv.id);
      }

      if (ids.length > 0) {
        // Remover la carga confirmada de pendientes y cerrar el modal YA,
        // para que la UI refleje el cambio inmediatamente.
        setPendingLoads((prev) => prev.filter((_, i) => i !== index));
        setShowPendingModal(false);

        // Obtener etiquetas para los IDs creados (puede llevar tiempo)
        setLabelsLoading(true);
        const labels: any[] = [];
        for (const id of ids) {
          try {
            const label = await inventoryLabelService.getInventoryLabelById(id);
            labels.push(label);
          } catch (err) {
            console.error("Error getting label:", err);
          }
        }

        // Configurar para impresión individual y abrir modal
        setCreatedInventoryIds(ids);
        setLabelsToPrint(labels);
        setLabelsLoading(false);

        // pequeño delay para asegurar que el backdrop/modal se cierre en el DOM antes de abrir impresión
        setTimeout(() => {
          setPrintModalOpen(true);
        }, 120);
      } else {
        // Si no se obtuvieron ids, aún cerrar modal de pendientes (evita bloqueo)
        setPendingLoads((prev) => prev.filter((_, i) => i !== index));
        setShowPendingModal(false);
      }

      // Mostrar toast de éxito
      setShowSuccess(true);
    } catch (error) {
      console.error("Error confirming load:", error);
      setLabelsLoading(false);
    } finally {
      setConfirmingLoad(false);
    }
  };

  // Cancelar una carga individual
  const handleCancelLoad = (index: number) => {
    setPendingLoads(prev => prev.filter((_, i) => i !== index));
  };

  // Nueva función: Confirmar todas las cargas pendientes
  const handleConfirmAllPendingLoads = async () => {
    if (pendingLoads.length === 0) return;

    setConfirmingLoad(true);
    setLabelsLoading(true);
    
    try {
      const allCreatedIds: number[] = [];
      const allLabels: any[] = [];

      for (const load of pendingLoads) {
        try {
          const result = await saveInventoryFromData(load);
          let ids: number[] = [];
          
          if (Array.isArray(result)) {
            ids = result.map((inv: any) => inv.id);
          } else if (result && 'id' in result) {
            ids = [result.id];
          } else if (result && 'inventories' in result && Array.isArray((result as any).inventories)) {
            ids = (result as any).inventories.map((inv: any) => inv.id);
          }
          
          allCreatedIds.push(...ids);
          
          for (const id of ids) {
            try {
              const label = await inventoryLabelService.getInventoryLabelById(id);
              allLabels.push(label);
            } catch (err) {
              console.error('Error getting label:', err);
            }
          }
        } catch (err) {
          console.error('Error saving load:', err);
        }
      }

      // Configurar para impresión de todas las etiquetas
      setCreatedInventoryIds(allCreatedIds);
      setLabelsToPrint(allLabels);
      setPrintModalOpen(true);
      
      // Limpiar cargas pendientes
      setPendingLoads([]);
      
      // Cerrar modal de pendientes
      setShowPendingModal(false);
      
      // Mostrar toast de éxito
      setShowSuccess(true);
    } catch (error) {
      console.error('Error confirming all loads:', error);
    } finally {
      setConfirmingLoad(false);
      setLabelsLoading(false);
    }
  };

  // Guardar todas las cargas pendientes + actual
  const handleSaveAllLoads = async () => {
    const allLoads = [...pendingLoads];
    if (confirmationData) {
      allLoads.push({
        ...confirmationData,
        id_supplier: selectedSupplierId,
        invoice_number: invoiceNumber,
      });
    }

    if (allLoads.length === 0) return;

    setLabelsLoading(true);
    const createdIds: number[] = [];
    const labels: any[] = [];

    for (const load of allLoads) {
      try {
        const result = await saveInventoryFromData(load);
        let ids: number[] = [];
        
        if (Array.isArray(result)) {
          ids = result.map((inv: any) => inv.id);
        } else if (result && 'id' in result) {
          ids = [result.id];
        } else if (result && 'inventories' in result && Array.isArray((result as any).inventories)) {
          ids = (result as any).inventories.map((inv: any) => inv.id);
        }
        
        createdIds.push(...ids);
        
        for (const id of ids) {
          try {
            const label = await inventoryLabelService.getInventoryLabelById(id);
            labels.push(label);
          } catch (err) {
            console.error('Error getting label:', err);
          }
        }
      } catch (err) {
        console.error('Error saving load:', err);
      }
    }

    setCreatedInventoryIds(createdIds);
    setLabelsToPrint(labels);
    setLabelsLoading(false);
    setPrintModalOpen(true);
    
    // Limpiar después de guardar
    setPendingLoads([]);
    setConfirmationData(null);
  };

  // ...existing useEffect and handleConfirmAndSaveWithPrint...
  React.useEffect(() => {
    if (mode === "manual" && manualSectionRef.current) {
      manualSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [mode]);

  const handleConfirmAndSaveWithPrint = async () => {
    const dataWithSupplier = {
      ...confirmationData,
      id_supplier: selectedSupplierId,
      invoice_number: invoiceNumber,
    };

    setConfirmationData(dataWithSupplier);

    const createdInventories = await handleConfirmAndSave();
    let ids: number[] = [];
    if (Array.isArray(createdInventories)) {
      ids = createdInventories.map((inv) => inv.id);
    } else if (createdInventories && createdInventories.id) {
      ids = [createdInventories.id];
    }
    if (ids.length > 0) {
      setCreatedInventoryIds(ids);
      setLabelsLoading(true);
      try {
        const labelPromises = ids.map((id) =>
          inventoryLabelService.getInventoryLabelById(id)
        );
        const labels = await Promise.all(labelPromises);
        setLabelsToPrint(labels);
      } catch (err) {
        setLabelsToPrint([]);
      }
      setLabelsLoading(false);
      setPrintModalOpen(true);
    }
  };

  if (!open && !showSuccess) return null;
console.log(pendingLoads)
  return (
    <>
      {/* Photo Preview Modal */}
      <BottlePreviewModal
        open={showPhotoPreview && !!bottlePhotoUrl}
        onClose={() => setShowPhotoPreview(false)}
        bottlePhotoUrl={bottlePhotoUrl || ""}
        bottleName={bottleName ?? undefined}
      />

      {/* QR Scanner Modal */}
      <QrScannerModal
        open={qrScannerOpen}
        onClose={handleQrScannerClose}
        onResult={handleQrScanResult}
      />
      {/* Photo QR Scanner Modal */}
      <UpcScanner
        open={photoScannerOpen}
        onClose={handlePhotoScannerClose}
        onResult={handlePhotoScanResult}
      />
      
      {/* UPC Lookup Modal */}
      <UpcLookupModal
        open={showUpcModal}
        onClose={() => setShowUpcModal(false)}
        onSuccess={() => {
          setShowUpcModal(false);
          setShowSuccess(true);
        }}
        onError={(message) => {
          console.error("UPC lookup error:", message);
        }}
      />
      
      {/* Pending Loads Modal */}
      <PendingLoadsModal
        open={showPendingModal}
        onClose={() => {
          setShowPendingModal(false);
          setSelectedPendingIndex(null);
        }}
        pendingLoads={pendingLoads}
        stations={stations}
        suppliers={suppliers}
        onConfirmLoad={handleConfirmSingleLoad}
        onCancelLoad={handleCancelLoad}
        onConfirmAll={handleConfirmAllPendingLoads}
        loading={confirmingLoad || labelsLoading}
        selectedIndex={selectedPendingIndex}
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
                {pendingLoads.length > 0 && (
                  <button
                    onClick={() => {
                      setSelectedPendingIndex(null);
                      setShowPendingModal(true);
                    }}
                    className="ml-2 bg-amber-500 hover:bg-amber-600 text-navy-700 px-2 py-1 rounded-full text-xs font-bold transition-colors"
                  >
                    {pendingLoads.length} pending
                  </button>
                )}
              </h3>
              
              <div className="flex items-center gap-2">
                {/* Botón de vista previa de foto - siempre visible si hay bottlePhotoUrl */}
                {bottlePhotoUrl && (
                  <button
                    onClick={() => setShowPhotoPreview(true)}
                    className="text-amber-400 hover:text-amber-300 transition-colors p-1.5 hover:bg-navy-800 rounded-full"
                    title="View bottle photo"
                  >
                    <FaEye size={20} />
                  </button>
                )}
                
                <button
                  onClick={handleReset}
                  className="text-white hover:text-gray-200 transition-colors text-2xl"
                >
                  &times;
                </button>
              </div>
            </div>
            
            {/* Step indicator - sin cambios */}
            <div className="px-6 pt-4 pb-0 sticky top-[52px] bg-white z-10 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep >= 1
                        ? "bg-[#092360] text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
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
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep >= 2
                        ? "bg-[#092360] text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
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
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      currentStep >= 3
                        ? "bg-[#092360] text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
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
              {/* Step 1 */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <SupplierSection
                    suppliers={suppliers}
                    suppliersLoading={suppliersLoading}
                    filteredSuppliers={filteredSuppliers}
                    supplierSearchTerm={supplierSearchTerm}
                    setSupplierSearchTerm={setSupplierSearchTerm}
                    selectedSupplierId={selectedSupplierId}
                    handleSupplierSelect={handleSupplierSelect}
                    showSupplierAlert={showSupplierAlert}
                    invoiceNumber={invoiceNumber}
                    setInvoiceNumber={setInvoiceNumber}
                  />

                  <StationSection
                    stations={stations}
                    selectedStationId={selectedStationId}
                    handleStationSelect={handleStationSelect}
                    showStationAlert={showStationAlert}
                  />

                  {/* New UPC Button */}
                  <div className="border-l-4 border-[#092360] pl-3 mb-4">
                    <h4 className="font-semibold text-[#092360] text-sm mb-2">
                      Can't find the bottle?
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowUpcModal(true)}
                      className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm flex items-center justify-center transition-colors"
                    >
                      <FaBarcode className="mr-2" />
                      Search New UPC
                    </button>
                  </div>

                  <div className="space-y-4">
                    <BottleMethodButtons
                      mode={mode}
                      handleQRClick={handleQRClick}
                      handlePhotoClick={handlePhotoClick}
                      handleManualClick={handleManualClick}
                      canProceedToBottleSelection={canProceedToBottleSelection}
                      showQrButton={showQrButton}
                    />

                    {mode === "manual" && (
                      <ManualBottleSearch
                        manualSectionRef={manualSectionRef}
                        searchLoading={searchLoading}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        filteredBottles={filteredBottles}
                        selectedBottleId={selectedBottleId}
                        handleBottleSelect={handleBottleSelect}
                        showAlert={showAlert}
                        canProceedToBottleSelection={canProceedToBottleSelection}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Details modal */}
              {detailsOpen && selectedBottleId && (
                <AddBottleDetailsModal
                  open={detailsOpen}
                  onClose={handlePreviousStep}
                  idBottle={selectedBottleId}
                  stations={stations}
                  onNext={handleDetailsNext}
                  bottlePhotoUrl={bottlePhotoUrl}
                  bottleName={bottleName}
                  initialData={{
                    ...(confirmationData || {}),
                    id_station: confirmationData?.id_station,
                    id_supplier: selectedSupplierId,
                    invoice_number: invoiceNumber,
                    sale_price:
                      confirmationData?.sale_price ??
                      (lastSalePrice != null ? lastSalePrice : undefined),
                    cost:
                      confirmationData?.cost ?? (lastCost != null ? lastCost : undefined),
                  }}
                />
              )}

              {/* Step 3: Confirmación */}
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

                  {/* Mostrar resumen de cargas pendientes si existen */}
                  {pendingLoads.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium text-amber-800">
                          {pendingLoads.length} bottle(s) pending
                        </h5>
                        <button
                          onClick={() => {
                            setSelectedPendingIndex(null);
                            setShowPendingModal(true);
                          }}
                          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 rounded-lg text-sm flex items-center transition-colors"
                        >
                          <FaEye className="mr-1" />
                          View All
                        </button>
                      </div>
                      
                      {/* Scrollable list of pending bottles */}
                      <div className="max-h-40 overflow-y-auto space-y-2 pr-2" style={{
                        scrollbarWidth: "thin",
                        scrollbarColor: "#d97706 #fef3c7",
                      }}>
                        {pendingLoads.map((load, index) => (
                          <div
                            key={index}
                            className="bg-white border border-amber-300 rounded-lg p-3 flex items-center justify-between hover:bg-amber-100 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">
                                {load.name|| `Bottle ${load.id_bottle}`}
                              </p>
                              <p className="text-xs text-gray-600">
                                ID: {load.id_bottle} • Qty: {load.quantity}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedPendingIndex(index);
                                setShowPendingModal(true);
                              }}
                              className="ml-2 text-amber-600 hover:text-amber-800 hover:bg-amber-200 p-2 rounded-full transition-colors flex-shrink-0"
                              title="View details"
                            >
                              <FaEye size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Detalles de la carga actual */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Bottle:</span>
                        <span className="text-gray-900">
                          {bottleName || selectedBottleId}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Supplier:</span>
                        <span className="text-gray-900">
                          {suppliers.find(
                            (s) => s.id === parseInt(selectedSupplierId)
                          )?.name || selectedSupplierId}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Invoice Number:</span>
                        <span className="text-gray-900">{invoiceNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Bottle ID:</span>
                        <span className="text-gray-900">{confirmationData.id_bottle}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Station:</span>
                        <span className="text-gray-900">
                          {stations.find(
                            (s) => s.id === confirmationData.id_station
                          )?.name || confirmationData.id_station}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Quantity:</span>
                        <span className="text-gray-900">{confirmationData.quantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Sale Price:</span>
                        <span className="text-gray-900">${confirmationData.sale_price}</span>
                      </div>
                      <div className="flex justify-between pt-2">
                        <span className="font-medium text-gray-600">Cost:</span>
                        <span className="font-semibold text-gray-900">${confirmationData.cost}</span>
                      </div>
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="space-y-3">
                    <button
                      onClick={handleAddAnotherLoad}
                      disabled={loading}
                      className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      <FaPlus className="mr-2" />
                      Add Another Bottle
                    </button>

                    <button
                      onClick={handleConfirmAndSaveWithPrint}
                      disabled={loading}
                      className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? "Saving..." : pendingLoads.length > 0 ? "Save Only This Bottle" : "Finish"}
                    </button>

                    {pendingLoads.length > 0 && (
                      <button
                        onClick={handleSaveAllLoads}
                        disabled={loading || labelsLoading}
                        className="w-full bg-navy-700 hover:bg-navy-800 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {labelsLoading ? "Saving..." : `Finish`}
                      </button>
                    )}

                  </div>
                </div>
              )}
            </div>
            {/* Footer navigation */}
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
                  Undo
                </button>
              ) : (
                <div></div>
              )}
              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className={`bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center ${
                    !selectedBottleId || !selectedStationId
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }`}
                  disabled={!selectedBottleId || !selectedStationId}
                >
                  Next
                  <FaArrowRight className="ml-2" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}
      
      {/* Modal de impresión */}
      <PrintLabelsModal
        open={printModalOpen}
        labelsLoading={labelsLoading}
        labelsToPrint={labelsToPrint}
        createdInventoryIds={createdInventoryIds}
        onPrint={() => {
          inventoryLabelExportService.printLabels(
            labelsToPrint.filter((l) => l && l.inventory)
          );
          setPrintModalOpen(false);
          setCreatedInventoryIds([]);
          setLabelsToPrint([]);
          setLabelsLoading(false);
          // Cerrar y resetear el formulario después de imprimir
          handleReset();
        }}
        onClose={() => {
          setPrintModalOpen(false);
          setLabelsLoading(false);
          setCreatedInventoryIds([]);
          setLabelsToPrint([]);
          // Cerrar y resetear el formulario al cerrar sin imprimir
          handleReset();
        }}
      />
      
      {/* Step 2: Details modal - renderizado fuera del modal padre */}
      {detailsOpen && selectedBottleId && (
        <AddBottleDetailsModal
          open={detailsOpen}
          onClose={handlePreviousStep}
          idBottle={selectedBottleId}
          stations={stations}
          onNext={handleDetailsNext}
          bottlePhotoUrl={bottlePhotoUrl}
          bottleName={bottleName}
          initialData={{
            ...(confirmationData || {}),
            id_station: confirmationData?.id_station || selectedStationId,
            id_supplier: selectedSupplierId,
            invoice_number: invoiceNumber,
            sale_price:
              confirmationData?.sale_price ??
              (lastSalePrice != null ? lastSalePrice : undefined),
            cost:
              confirmationData?.cost ?? (lastCost != null ? lastCost : undefined),
          }}
        />
      )}
    </>
  );
}

export default AddBottleModal;
