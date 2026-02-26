import React, { useState, useEffect, useRef } from "react";
import { FaTimes, FaSave, FaSpinner, FaPlus, FaArrowRight, FaArrowLeft, FaWineBottle, FaEye, FaQrcode, FaCamera, FaBarcode, FaCheckCircle } from "react-icons/fa";
import { usePhysicalInventory } from "@/hooks/usePhysicalInventory";
import { useBottleClient } from "@/context/BottleClientContext";
import { useStations } from "@/context/StationContext";
import ImageView from "@/components/ui/ImageView";
import QrScannerModal from "@/components/ui/QrScanner";
import UpcScannerModal from "@/components/labels/UpcScannerModal";
import UpcLookupModal from "@/components/labels/UpcLookupModal";
import PhysicalInventoryPendingLoadsModal from "@/components/inventory/PhysicalInventoryPendingLoadsModal";

interface PhysicalInventoryFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface PendingLoad {
  date: string;
  time: string;
  quantity: number;
  id_bottle: number;
  cost?: number;
  bottleName?: string;
  bottlePhoto?: string;
}

const PhysicalInventoryFormModal: React.FC<PhysicalInventoryFormModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const {
    formData,
    validationErrors,
    isSubmitting,
    updateField,
    resetForm,
    handleCreate,
    clearMessages,
  } = usePhysicalInventory();

  const { getPaginatedBottles } = useBottleClient();
  const { stations, fetchStations } = useStations();
  const [bottles, setBottles] = useState<any[]>([]);
  const [bottleSearchTerm, setBottleSearchTerm] = useState("");
  const [stationSearchTerm, setStationSearchTerm] = useState("");
  const [selectedStationId, setSelectedStationId] = useState<number | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [pendingLoads, setPendingLoads] = useState<PendingLoad[]>([]);
  const [showPhotoPreview, setShowPhotoPreview] = useState(false);
  const [selectedBottleForPreview, setSelectedBottleForPreview] = useState<any>(null);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [photoScannerOpen, setPhotoScannerOpen] = useState(false);
  const [showUpcModal, setShowUpcModal] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  
  // Current entry fields
  const [currentBottleId, setCurrentBottleId] = useState<number | null>(null);
  const [currentQuantity, setCurrentQuantity] = useState<number>(1);
  const [currentCost, setCurrentCost] = useState<number | undefined>(undefined);
  
  const modalContentRef = useRef<HTMLDivElement>(null);
  const totalSteps = 2;

  // Load bottles and stations on mount
  useEffect(() => {
    if (open) {
      getPaginatedBottles({ page: 1, limit: 50 })
        .then(resp => setBottles(Array.isArray(resp.items) ? resp.items : []))
        .catch(err => console.error("Error loading bottles:", err));
      
      fetchStations().catch(err => console.error("Error loading stations:", err));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Reset form when opening
  useEffect(() => {
    if (open) {
      resetForm();
      setCurrentStep(1);
      setPendingLoads([]);
      setCurrentBottleId(null);
      setCurrentQuantity(1);
      setCurrentCost(undefined);
      setSelectedStationId(null);
      setStationSearchTerm("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Search bottles with debounce
  useEffect(() => {
    if (!open || !bottleSearchTerm.trim()) return;

    const timer = setTimeout(() => {
      getPaginatedBottles({
        search: bottleSearchTerm,
        page: 1,
        limit: 50,
      })
        .then(resp => setBottles(Array.isArray(resp.items) ? resp.items : []))
        .catch(err => console.error("Error searching bottles:", err));
    }, 300);

    return () => clearTimeout(timer);
  }, [bottleSearchTerm, open, getPaginatedBottles]);

  const filteredBottles = bottles;

  // Handle bottle selection with auto-advance
  const handleBottleSelectAndAdvance = (bottleId: number) => {
    setCurrentBottleId(bottleId);
    setTimeout(() => {
      if (currentStep === 1) {
        setCurrentStep(2);
      }
    }, 300);
  };

  const handleAddAnother = () => {
    if (!currentBottleId || currentQuantity < 1) return;

    // Check if bottle already exists in pending loads
    const isDuplicate = pendingLoads.some(load => load.id_bottle === currentBottleId);
    
    if (isDuplicate) {
      // Show warning and don't add
      setDuplicateWarning(true);
      setTimeout(() => setDuplicateWarning(false), 3000);
      return;
    }

    const selectedBottle = bottles.find(b => b.id === currentBottleId);
    const newPendingLoad: PendingLoad = {
      date: formData.date,
      time: formData.time,
      quantity: currentQuantity,
      id_bottle: currentBottleId,
      cost: currentCost,
      bottleName: selectedBottle?.name,
      bottlePhoto: selectedBottle?.photo,
    };
    
    setPendingLoads(prev => [...prev, newPendingLoad]);
    
    // Reset current entry
    setCurrentBottleId(null);
    setCurrentQuantity(1);
    setCurrentCost(undefined);
    setCurrentStep(1);
    setBottleSearchTerm("");
  };

  const handleSaveAll = async () => {
    // Build final list including current entry
    let finalLoads = [...pendingLoads];
    
    // Add current entry if valid and not duplicate
    if (currentBottleId && currentQuantity > 0) {
      // Check if current bottle is already in pending loads
      const isDuplicate = pendingLoads.some(load => load.id_bottle === currentBottleId);
      
      if (!isDuplicate) {
        const selectedBottle = bottles.find(b => b.id === currentBottleId);
        const newLoad: PendingLoad = {
          date: formData.date,
          time: formData.time,
          quantity: currentQuantity,
          id_bottle: currentBottleId,
          cost: currentCost,
          bottleName: selectedBottle?.name,
          bottlePhoto: selectedBottle?.photo,
        };
        finalLoads = [...finalLoads, newLoad];
      }
    }
    
    if (finalLoads.length === 0) return;
    
    // Convert to details array
    const details = finalLoads.map(load => ({
      id_bottle: load.id_bottle,
      quantity: load.quantity,
      cost: load.cost,
    }));

    // Pass data directly to handleCreate to avoid state update delays
    const dataToSubmit = {
      details: details,
      id_station: selectedStationId || undefined,
    };

    const success = await handleCreate(dataToSubmit);

    if (success) {
      if (onSuccess) onSuccess();
      handleClose();
    }
  };

  const handleConfirmAllPending = () => {
    // Just close the modal - items are already in the pending array
    setShowPendingModal(false);
  };

  const handleRemovePending = (index: number) => {
    setPendingLoads(prev => prev.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    resetForm();
    clearMessages();
    setBottleSearchTerm("");
    setCurrentStep(1);
    setPendingLoads([]);
    setCurrentBottleId(null);
    setCurrentQuantity(1);
    setCurrentCost(undefined);
    onClose();
  };

  const handleNextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // QR Scanner handlers
  const handleQrScanResult = async (barcode: string) => {
    setQrScannerOpen(false);
    try {
      const response = await getPaginatedBottles({
        search: barcode,
        page: 1,
        limit: 1,
      });
      
      if (response.items && response.items.length > 0) {
        const bottle = response.items[0];
        handleBottleSelectAndAdvance(bottle.id!);
      }
    } catch (error) {
      console.error("Error searching bottle by barcode:", error);
    }
  };

  const handleQrScannerClose = () => {
    setQrScannerOpen(false);
  };

  // Photo Scanner handlers
  const handlePhotoScanResult = async (barcode: string) => {
    setPhotoScannerOpen(false);
    try {
      const response = await getPaginatedBottles({
        search: barcode,
        page: 1,
        limit: 1,
      });
      
      if (response.items && response.items.length > 0) {
        const bottle = response.items[0];
        handleBottleSelectAndAdvance(bottle.id!);
      }
    } catch (error) {
      console.error("Error searching bottle by barcode:", error);
    }
  };

  const handlePhotoScannerClose = () => {
    setPhotoScannerOpen(false);
  };

  const selectedBottle = bottles.find(b => b.id === currentBottleId);

  if (!open) return null;

  return (
    <>
      {/* QR Scanner Modal */}
      <QrScannerModal
        open={qrScannerOpen}
        onClose={handleQrScannerClose}
        onResult={handleQrScanResult}
      />

      {/* Photo UPC Scanner Modal */}
      <UpcScannerModal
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
          getPaginatedBottles({ page: 1, limit: 50 })
            .then(resp => setBottles(Array.isArray(resp.items) ? resp.items : []))
            .catch(err => console.error("Error loading bottles:", err));
        }}
        onError={(message) => {
          console.error("UPC lookup error:", message);
        }}
      />

      {/* Photo Preview Modal */}
      {showPhotoPreview && selectedBottleForPreview && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75" onClick={() => setShowPhotoPreview(false)}>
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <button
              onClick={() => setShowPhotoPreview(false)}
              className="absolute top-2 right-2 bg-white rounded-full p-2 hover:bg-gray-100"
            >
              <FaTimes />
            </button>
            <ImageView
              src={selectedBottleForPreview.photo}
              alt={selectedBottleForPreview.name || "Bottle"}
              className="max-w-full max-h-[85vh] object-contain"
              isBottle
            />
            <div className="mt-4 text-center text-white">
              <h3 className="text-xl font-bold">{selectedBottleForPreview.name}</h3>
              <p className="text-sm">{selectedBottleForPreview.brand}</p>
            </div>
          </div>
        </div>
      )}

      {/* Pending Loads Modal */}
      <PhysicalInventoryPendingLoadsModal
        open={showPendingModal}
        onClose={() => setShowPendingModal(false)}
        pendingLoads={pendingLoads}
        onCancelLoad={handleRemovePending}
        onConfirmAll={handleConfirmAllPending}
        loading={isSubmitting}
      />

      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
          {/* Header with Baseline Badge */}
          <div className="bg-[#092360] rounded-t-lg px-4 py-3 flex justify-between items-center text-white relative">
            <h3 className="text-lg font-bold flex items-center">
              <FaWineBottle className="mr-2" />
              Physical Inventory
              {pendingLoads.length > 0 && (
                <button
                  onClick={() => setShowPendingModal(true)}
                  className="ml-2 bg-amber-500 hover:bg-amber-600 text-navy-700 px-2 py-1 rounded-full text-xs font-bold transition-colors"
                >
                  {pendingLoads.length} pending
                </button>
              )}
            </h3>
            <div className="flex items-center gap-2">
              {/* Baseline Badge/Toggle in Corner */}
              <div className="flex items-center bg-white/10 rounded-lg px-2 py-1 mr-2">
                <input
                  type="checkbox"
                  id="is_baseline_header"
                  checked={formData.is_baseline}
                  onChange={(e) => updateField("is_baseline", e.target.checked)}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded mr-2"
                  disabled={isSubmitting}
                />
                <label htmlFor="is_baseline_header" className="text-sm font-medium cursor-pointer flex items-center">
                  {formData.is_baseline && <FaCheckCircle className="mr-1 text-green-400" />}
                  Baseline
                </label>
              </div>
              {selectedBottle?.photo && (
                <button
                  onClick={() => {
                    setSelectedBottleForPreview(selectedBottle);
                    setShowPhotoPreview(true);
                  }}
                  className="text-amber-400 hover:text-amber-300 transition-colors p-1.5 hover:bg-navy-800 rounded-full"
                  title="View bottle photo"
                >
                  <FaEye size={20} />
                </button>
              )}
              <button
                onClick={handleClose}
                className="text-white hover:text-gray-200 transition-colors text-2xl"
                disabled={isSubmitting}
              >
                ×
              </button>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="px-6 pt-4 pb-0 bg-white border-b border-gray-100">
            {/* Duplicate Warning */}
            {duplicateWarning && (
              <div className="mb-3 bg-amber-50 border border-amber-400 text-amber-800 px-4 py-3 rounded-lg flex items-center">
                <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">This bottle is already in the pending list</span>
              </div>
            )}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}>
                    1
                  </span>
                  <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300" style={{ width: `${currentStep > 1 ? "100%" : "0%"}` }}></div>
                  </div>
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}>
                    2
                  </span>
                </div>
              <div className="text-sm text-gray-500 font-medium">
                Step {currentStep} of {totalSteps}
              </div>
            </div>
          </div>

          {/* Content */}
          <div ref={modalContentRef} className="flex-1 overflow-y-auto p-6" style={{ scrollbarWidth: "thin", scrollbarColor: "#cbd5e0 #f7fafc" }}>
            {/* Step 1: Select Bottle */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="border-l-4 border-[#092360] pl-3 mb-4">
                  <h4 className="font-semibold text-[#092360] text-sm mb-2">
                    Select Bottle
                  </h4>
                  <p className="text-xs text-gray-500 mb-3">
                    Search and select the bottle to count
                  </p>
                </div>

                {/* Scanner Buttons */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setQrScannerOpen(true)}
                    className="flex flex-col items-center justify-center p-3 border-2 border-[#092360] text-[#092360] rounded-lg hover:bg-[#092360] hover:text-white transition-colors"
                  >
                    <FaQrcode size={24} className="mb-1" />
                    <span className="text-xs font-medium">QR Code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoScannerOpen(true)}
                    className="flex flex-col items-center justify-center p-3 border-2 border-[#092360] text-[#092360] rounded-lg hover:bg-[#092360] hover:text-white transition-colors"
                  >
                    <FaCamera size={24} className="mb-1" />
                    <span className="text-xs font-medium">Photo UPC</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUpcModal(true)}
                    className="flex flex-col items-center justify-center p-3 border-2 border-amber-600 text-amber-600 rounded-lg hover:bg-amber-600 hover:text-white transition-colors"
                  >
                    <FaBarcode size={24} className="mb-1" />
                    <span className="text-xs font-medium">New UPC</span>
                  </button>
                </div>

                {/* Bottle Search */}
                <div>
                  <label htmlFor="bottle-search" className="block text-sm font-medium text-gray-700 mb-1">
                    Search Bottle <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="bottle-search"
                    value={bottleSearchTerm}
                    onChange={(e) => setBottleSearchTerm(e.target.value)}
                    placeholder="Search by name, brand, barcode..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent mb-2"
                    disabled={isSubmitting}
                  />
                  <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg" style={{
                    scrollbarWidth: "thin",
                    scrollbarColor: "#092360 #f1f5f9",
                  }}>
                    {filteredBottles.length > 0 ? (
                      filteredBottles.map((bottle) => (
                        <div
                          key={bottle.id}
                          onClick={() => handleBottleSelectAndAdvance(bottle.id!)}
                          className={`p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors ${
                            currentBottleId === bottle.id ? "bg-blue-50 border-l-4 border-l-[#092360]" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {bottle.photo && (
                              <ImageView
                                src={bottle.photo}
                                alt={bottle.name || "Bottle"}
                                className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                                isBottle
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{bottle.name}</p>
                              <p className="text-sm text-gray-500 truncate">
                                {bottle.brand} • {bottle.category}/{bottle.type}
                                {bottle.barcode && ` • ${bottle.barcode}`}
                              </p>
                            </div>
                            {currentBottleId === bottle.id && (
                              <div className="flex-shrink-0">
                                <div className="w-5 h-5 bg-[#092360] rounded-full flex items-center justify-center">
                                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        {bottleSearchTerm ? "No bottles found" : "Start typing to search"}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Count Details */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="border-l-4 border-[#092360] pl-3 mb-4">
                  <h4 className="font-semibold text-[#092360] text-sm mb-2">
                    Count Details
                  </h4>
                  <p className="text-xs text-gray-500">
                    Enter the physical count information
                  </p>
                </div>

                {/* Selected Bottle Preview */}
                {selectedBottle && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-3">
                      {selectedBottle.photo && (
                        <ImageView
                          src={selectedBottle.photo}
                          alt={selectedBottle.name || "Bottle"}
                          className="h-16 w-16 rounded-lg object-cover"
                          isBottle
                        />
                      )}
                      <div>
                        <p className="font-semibold text-gray-900">{selectedBottle.name}</p>
                        <p className="text-sm text-gray-600">{selectedBottle.brand}</p>
                        <p className="text-xs text-gray-500">
                          {selectedBottle.category} • {selectedBottle.type}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Date Field */}
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="date"
                    value={formData.date}
                    onChange={(e) => updateField("date", e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent ${
                      validationErrors.date ? "border-red-500" : "border-gray-300"
                    }`}
                    disabled={isSubmitting}
                  />
                  {validationErrors.date && (
                    <p className="mt-1 text-sm text-red-500">{validationErrors.date}</p>
                  )}
                </div>

                {/* Time Field */}
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
                    Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    id="time"
                    value={formData.time}
                    onChange={(e) => updateField("time", e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent ${
                      validationErrors.time ? "border-red-500" : "border-gray-300"
                    }`}
                    disabled={isSubmitting}
                  />
                  {validationErrors.time && (
                    <p className="mt-1 text-sm text-red-500">{validationErrors.time}</p>
                  )}
                </div>

                {/* Station Selector */}
                <div>
                  <label htmlFor="station-search" className="block text-sm font-medium text-gray-700 mb-1">
                    Station (Optional)
                  </label>
                  <input
                    type="text"
                    id="station-search"
                    value={stationSearchTerm}
                    onChange={(e) => setStationSearchTerm(e.target.value)}
                    placeholder="Search station or leave empty for all..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent mb-2"
                    disabled={isSubmitting}
                  />
                  <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                    {/* All Stations Option */}
                    <div
                      onClick={() => {
                        setSelectedStationId(null);
                        setStationSearchTerm("All Stations");
                      }}
                      className={`p-2 cursor-pointer hover:bg-gray-50 border-b border-gray-100 transition-colors ${
                        selectedStationId === null ? "bg-blue-50 border-l-4 border-l-[#092360]" : ""
                      }`}
                    >
                      <p className="font-medium text-gray-900">All Stations</p>
                      <p className="text-xs text-gray-500">No station filter</p>
                    </div>
                    {/* Filtered Stations */}
                    {stations
                      .filter(station => 
                        !stationSearchTerm || 
                        stationSearchTerm === "All Stations" ||
                        station.type.toLowerCase().includes(stationSearchTerm.toLowerCase())
                      )
                      .map((station) => (
                        <div
                          key={station.id}
                          onClick={() => {
                            setSelectedStationId(station.id);
                            setStationSearchTerm(station.type);
                          }}
                          className={`p-2 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors ${
                            selectedStationId === station.id ? "bg-blue-50 border-l-4 border-l-[#092360]" : ""
                          }`}
                        >
                          <p className="font-medium text-gray-900">{station.type}</p>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Quantity Field */}
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    min="1"
                    value={currentQuantity}
                    onChange={(e) => setCurrentQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Cost Field (Optional) */}
                <div>
                  <label htmlFor="cost" className="block text-sm font-medium text-gray-700 mb-1">
                    Cost (Optional)
                  </label>
                  <input
                    type="number"
                    id="cost"
                    min="0"
                    step="0.01"
                    value={currentCost || ""}
                    onChange={(e) => setCurrentCost(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Pending Loads List */}
                {pendingLoads.length > 0 && (
                  <div className="bg-blue-50 rounded-lg p-3 space-y-2">
                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Pending Items ({pendingLoads.length})</h5>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {pendingLoads.map((load, index) => (
                        <div key={index} className="flex items-center justify-between bg-white rounded p-2 text-xs">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            {load.bottlePhoto && (
                              <ImageView
                                src={load.bottlePhoto}
                                alt={load.bottleName || "Bottle"}
                                className="h-8 w-8 rounded object-cover flex-shrink-0"
                                isBottle
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{load.bottleName}</p>
                              <p className="text-gray-500">Qty: {load.quantity} {load.cost ? `• $${load.cost.toFixed(2)}` : ""}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemovePending(index)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Remove"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3 pt-4">
                  <button
                    type="button"
                    onClick={handleAddAnother}
                    disabled={isSubmitting || !currentBottleId || currentQuantity < 1}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors disabled:bg-amber-600/50 disabled:cursor-not-allowed"
                  >
                    <FaPlus className="mr-2" />
                    Add Another Count
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePreviousStep}
                className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center"
                disabled={isSubmitting}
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
                disabled={!currentBottleId}
                className="bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center disabled:bg-[#092360]/50 disabled:cursor-not-allowed"
              >
                Next
                <FaArrowRight className="ml-2" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={isSubmitting || (pendingLoads.length === 0 && (!currentBottleId || currentQuantity < 1))}
                className="bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors disabled:bg-[#092360]/50"
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2" />
                    Save All
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PhysicalInventoryFormModal;
