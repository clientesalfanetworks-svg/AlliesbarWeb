import React, { useState, useEffect, useRef } from "react";
import { FaTimes, FaSave, FaSpinner, FaPlus, FaArrowRight, FaArrowLeft, FaWineBottle, FaEye, FaQrcode, FaCamera, FaBarcode } from "react-icons/fa";
import { usePhysicalInventory } from "@/hooks/usePhysicalInventory";
import { useBottleClient } from "@/context/BottleClientContext";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import type { PhysicalInventory } from "@/core/models/physicalInventory";
import ImageView from "@/components/ui/ImageView";
import QrScannerModal from "@/components/ui/QrScanner";
import UpcScannerModal from "@/components/labels/UpcScannerModal";
import UpcLookupModal from "@/components/labels/UpcLookupModal";

interface PhysicalInventoryFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editingInventory?: PhysicalInventory | null;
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
  editingInventory,
}) => {
  const {
    formData,
    validationErrors,
    isSubmitting,
    updateField,
    resetForm,
    loadPhysicalInventory,
    handleCreate,
    handleUpdate,
    clearMessages,
  } = usePhysicalInventory();

  const { getPaginatedBottles} = useBottleClient();
  const { fetchPaginatedPhysicalInventories } = usePhysicalInventories();
  const [bottles, setBottles] = useState<any[]>([]);
  const [bottleSearchTerm, setBottleSearchTerm] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [pendingLoads, setPendingLoads] = useState<PendingLoad[]>([]);
  const [showPhotoPreview, setShowPhotoPreview] = useState(false);
  const [selectedBottleForPreview, setSelectedBottleForPreview] = useState<any>(null);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [photoScannerOpen, setPhotoScannerOpen] = useState(false);
  const [showUpcModal, setShowUpcModal] = useState(false);
  const [showCostField, setShowCostField] = useState(true); // Show cost by default, hide if no existing entries
  const modalContentRef = useRef<HTMLDivElement>(null);
  const fetchPaginatedRef = useRef(fetchPaginatedPhysicalInventories);
  const totalSteps = 2;

  // Update ref when function changes
  useEffect(() => {
    fetchPaginatedRef.current = fetchPaginatedPhysicalInventories;
  }, [fetchPaginatedPhysicalInventories]);

  // Load bottles on mount
  useEffect(() => {
    if (open) {
      getPaginatedBottles({ page: 1, limit: 50 })
        .then(resp => setBottles(Array.isArray(resp.items) ? resp.items : []))
        .catch(err => console.error("Error loading bottles:", err));
    }
  }, [open, getPaginatedBottles]);

  // Load editing data if provided
  useEffect(() => {
    if (open && editingInventory) {
      loadPhysicalInventory(editingInventory.id);
      setCurrentStep(2); // Go directly to step 2 for editing
      setShowCostField(true); // Always show cost field when editing
    } else if (open && !editingInventory) {
      resetForm();
      setCurrentStep(1);
      setShowCostField(true); // Default to showing on open
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingInventory?.id]); // Only depend on open and editingInventory.id, not the functions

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

  // Check if bottle has existing entries to determine if cost field should be shown
  useEffect(() => {
    if (!open || !formData.id_bottle || editingInventory) return;

    const checkExistingEntries = async () => {
      try {
        const response = await fetchPaginatedRef.current({
          id_bottle: formData.id_bottle ?? undefined,
          activatePaginated: true,
          page: 1,
          limit: 10,
        });
        
        // Show cost field ONLY if there are NO existing entries (first time entry for this bottle)
        setShowCostField(!response.items || response.items.length === 0);
      } catch (error) {
        console.error("Error checking existing entries:", error);
        // On error, default to showing the cost field
        setShowCostField(true);
      }
    };

    checkExistingEntries();
  }, [formData.id_bottle, open, editingInventory]);

  // Filter bottles - bottles array already filtered by server when searching
  const filteredBottles = bottles;

  // Handle bottle selection with auto-advance
  const handleBottleSelectAndAdvance = (bottleId: number) => {
    updateField("id_bottle", bottleId);
    // Auto-advance to next step after selection like QR/UPC scanning
    setTimeout(() => {
      if (currentStep === 1) {
        setCurrentStep(2);
      }
    }, 300);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    let success = false;
    if (editingInventory) {
      success = await handleUpdate(editingInventory.id);
    } else {
      success = await handleCreate();
    }

    if (success && onSuccess) {
      onSuccess();
    }
    
    return success;
  };

  const handleAddAnother = () => {
    const selectedBottle = bottles.find(b => b.id === formData.id_bottle);
    const newPendingLoad: PendingLoad = {
      date: formData.date,
      time: formData.time,
      quantity: formData.quantity,
      id_bottle: formData.id_bottle!,
      cost: formData.cost,
      bottleName: selectedBottle?.name,
      bottlePhoto: selectedBottle?.photo,
    };
    
    setPendingLoads(prev => [...prev, newPendingLoad]);
    resetForm();
    setCurrentStep(1);
    setBottleSearchTerm("");
    setShowCostField(true); // Reset for next entry
  };

  const handleSaveAll = async () => {
    // Save current form first
    await handleSubmit();
    
    // Then save all pending loads
    for (const load of pendingLoads) {
      updateField("date", load.date);
      updateField("time", load.time);
      updateField("quantity", load.quantity);
      updateField("id_bottle", load.id_bottle);
      updateField("cost", load.cost);
      await handleSubmit();
    }
    
    setPendingLoads([]);
    handleClose();
  };

  const handleConfirmSinglePending = async (index: number) => {
    const load = pendingLoads[index];
    updateField("date", load.date);
    updateField("time", load.time);
    updateField("quantity", load.quantity);
    updateField("id_bottle", load.id_bottle);
    updateField("cost", load.cost);
    
    const success = await handleSubmit();
    if (success) {
      setPendingLoads(prev => prev.filter((_, i) => i !== index));
      setShowPendingModal(false);
    }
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
    setShowCostField(true); // Reset to default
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
      } else {
        console.log("Bottle not found with barcode:", barcode);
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
      } else {
        console.log("Bottle not found with barcode:", barcode);
      }
    } catch (error) {
      console.error("Error searching bottle by barcode:", error);
    }
  };

  const handlePhotoScannerClose = () => {
    setPhotoScannerOpen(false);
  };

  const selectedBottle = bottles.find(b => b.id === formData.id_bottle);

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
          // Refresh bottles list after adding new bottle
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
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75" onClick={() => setShowPhotoPreview(false)}>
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
      {showPendingModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
            <div className="bg-[#092360] rounded-t-lg px-4 py-3 flex justify-between items-center text-white">
              <h3 className="text-lg font-bold flex items-center">
                <FaWineBottle className="mr-2" />
                Pending Loads ({pendingLoads.length})
              </h3>
              <button onClick={() => setShowPendingModal(false)} className="text-white hover:text-gray-200">
                <FaTimes size={20} />
              </button>
            </div>
            <div className="overflow-y-auto p-6 flex-grow">
              <div className="space-y-3">
                {pendingLoads.map((load, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-[#092360] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        {load.bottlePhoto && (
                          <ImageView
                            src={load.bottlePhoto}
                            alt={load.bottleName || "Bottle"}
                            className="h-12 w-12 rounded-full object-cover"
                            isBottle
                          />
                        )}
                        <div>
                          <p className="font-semibold text-gray-900">{load.bottleName || `Bottle ${load.id_bottle}`}</p>
                          <p className="text-sm text-gray-500">Quantity: {load.quantity}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleConfirmSinglePending(index)}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                          disabled={isSubmitting}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => handleRemovePending(index)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mt-2">
                      <div>Date: {load.date}</div>
                      <div>Time: {load.time}</div>
                      {load.cost && <div className="col-span-2">Cost: ${load.cost.toFixed(2)}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="bg-[#092360] rounded-t-lg px-4 py-3 flex justify-between items-center text-white">
            <h3 className="text-lg font-bold flex items-center">
              <FaWineBottle className="mr-2" />
              {editingInventory ? "Edit Physical Inventory" : "Physical Inventory Count"}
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
          {!editingInventory && (
            <div className="px-6 pt-4 pb-0 bg-white border-b border-gray-100">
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
          )}

          {/* Content */}
          <div ref={modalContentRef} className="flex-1 overflow-y-auto p-6" style={{ scrollbarWidth: "thin", scrollbarColor: "#cbd5e0 #f7fafc" }}>
            {/* Step 1: Select Bottle and Basic Info */}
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

                {/* Bottle Search and Select */}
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
                            formData.id_bottle === bottle.id ? "bg-blue-50 border-l-4 border-l-[#092360]" : ""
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
                            {formData.id_bottle === bottle.id && (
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
                  {validationErrors.id_bottle && (
                    <p className="mt-1 text-sm text-red-500">{validationErrors.id_bottle}</p>
                  )}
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

                {/* Quantity Field */}
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="quantity"
                    value={formData.quantity}
                    onChange={(e) => updateField("quantity", Number(e.target.value))}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent ${
                      validationErrors.quantity ? "border-red-500" : "border-gray-300"
                    }`}
                    disabled={isSubmitting}
                  />
                  {validationErrors.quantity && (
                    <p className="mt-1 text-sm text-red-500">{validationErrors.quantity}</p>
                  )}
                </div>

                {/* Cost Field (Optional) - Only show if there are existing entries for this bottle or when editing */}
                {(showCostField || editingInventory) && (
                  <div>
                    <label htmlFor="cost" className="block text-sm font-medium text-gray-700 mb-1">
                      Cost (Optional)
                    </label>
                    <input
                      type="number"
                      id="cost"
                      min="0"
                      step="0.01"
                      value={formData.cost || ""}
                      onChange={(e) => updateField("cost", e.target.value ? Number(e.target.value) : undefined)}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#092360] focus:border-transparent ${
                        validationErrors.cost ? "border-red-500" : "border-gray-300"
                      }`}
                      disabled={isSubmitting}
                    />
                    {validationErrors.cost && (
                      <p className="mt-1 text-sm text-red-500">{validationErrors.cost}</p>
                    )}
                  </div>
                )}

                {/* Action Buttons for Multiple Entries */}
                {!editingInventory && (
                  <div className="space-y-3 pt-4">
                    <button
                      type="button"
                      onClick={handleAddAnother}
                      disabled={isSubmitting || !formData.id_bottle}
                      className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors disabled:bg-amber-600/50 disabled:cursor-not-allowed"
                    >
                      <FaPlus className="mr-2" />
                      Add Another Count
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between">
            {currentStep > 1 && !editingInventory ? (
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
            
            {editingInventory ? (
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={isSubmitting}
                className="bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center disabled:bg-[#092360]/50"
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Updating...
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2" />
                    Update
                  </>
                )}
              </button>
            ) : currentStep < totalSteps ? (
              <button
                type="button"
                onClick={handleNextStep}
                disabled={!formData.id_bottle}
                className="bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center disabled:bg-[#092360]/50 disabled:cursor-not-allowed"
              >
                Next
                <FaArrowRight className="ml-2" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  disabled={isSubmitting || !formData.id_bottle}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors disabled:bg-gray-600/50"
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FaSave className="mr-2" />
                      {pendingLoads.length > 0 ? "Save This Only" : "Finish"}
                    </>
                  )}
                </button>
                
                {pendingLoads.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSaveAll}
                    disabled={isSubmitting || !formData.id_bottle}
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
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PhysicalInventoryFormModal;
