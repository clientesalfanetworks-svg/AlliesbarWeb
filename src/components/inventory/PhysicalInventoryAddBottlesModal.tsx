import React, { useState, useEffect } from "react";
import { FaPlus, FaCheckCircle, FaWineBottle, FaSearch, FaQrcode, FaBarcode, FaEye, FaTimes } from "react-icons/fa";
import { useBottleClient } from "@/context/BottleClientContext";
import ImageView from "@/components/ui/ImageView";
import QrScannerModal from "@/components/ui/QrScanner";
import UpcScannerModal from "@/components/labels/UpcScannerModal";
import PhysicalInventoryPendingLoadsModal from "./PhysicalInventoryPendingLoadsModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

interface PhysicalInventoryAddBottlesModalProps {
  open: boolean;
  onClose: () => void;
  onAddBottle: (bottle: any, quantity: number, cost?: number) => Promise<void>;
  onAddBottleDirect?: (bottle: any, quantity: number, cost?: number) => Promise<void>;
  existingBottleIds: number[];
}

const PhysicalInventoryAddBottlesModal: React.FC<PhysicalInventoryAddBottlesModalProps> = ({
  open,
  onClose,
  onAddBottle,
  onAddBottleDirect,
  existingBottleIds,
}) => {
  const { getPaginatedBottles } = useBottleClient();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [availableBottles, setAvailableBottles] = useState<any[]>([]);
  const [selectedBottle, setSelectedBottle] = useState<any>(null);
  const [newQuantity, setNewQuantity] = useState<number>(1);
  const [newCost, setNewCost] = useState<number | undefined>(undefined);
  
  // Pending bottles state
  const [pendingBottles, setPendingBottles] = useState<Array<{
    bottle: any;
    quantity: number;
    cost?: number;
  }>>([]);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [showConfirmAllDialog, setShowConfirmAllDialog] = useState(false);
  const [isProcessingAll, setIsProcessingAll] = useState(false);
  
  // Scanner states
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [upcScannerOpen, setUpcScannerOpen] = useState(false);
  
  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // Auto-hide toast after 3 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  // Load bottles when modal opens
  useEffect(() => {
    if (open) {
      getPaginatedBottles({ page: 1, limit: 50 })
        .then(resp => setAvailableBottles(Array.isArray(resp.items) ? resp.items : []))
        .catch(err => console.error("Error loading bottles:", err));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Search bottles with debounce
  useEffect(() => {
    if (!open || !searchTerm.trim()) return;

    const timer = setTimeout(() => {
      getPaginatedBottles({
        page: 1,
        limit: 50,
        search: searchTerm,
      })
        .then(resp => setAvailableBottles(Array.isArray(resp.items) ? resp.items : []))
        .catch(err => console.error("Error searching bottles:", err));
    }, 500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, open]);

  // Reset form when closing
  useEffect(() => {
    if (!open) {
      setSelectedBottle(null);
      setSearchTerm("");
      setNewQuantity(1);
      setNewCost(undefined);
    }
  }, [open]);

  const handleQrScan = async (barcode: string) => {
    try {
      // Search by barcode using filters
      const response = await getPaginatedBottles({ 
        page: 1, 
        limit: 1, 
        search: barcode 
      });
      
      if (response.items && response.items.length > 0) {
        const bottle = response.items[0];
        setSelectedBottle(bottle);
        setSearchTerm(bottle.name || "");
        setQrScannerOpen(false);
      } else {
        setToastMessage("Bottle not found with this barcode");
        setToastType("error");
        setShowToast(true);
      }
    } catch (error) {
      console.error("Error finding bottle:", error);
      setToastMessage("Error scanning QR code");
      setToastType("error");
      setShowToast(true);
    }
  };

  const handleUpcScan = async (barcode: string) => {
    try {
      // Search by UPC/barcode using filters
      const response = await getPaginatedBottles({ 
        page: 1, 
        limit: 1, 
        search: barcode 
      });
      
      if (response.items && response.items.length > 0) {
        const bottle = response.items[0];
        setSelectedBottle(bottle);
        setSearchTerm(bottle.name || "");
        setUpcScannerOpen(false);
      } else {
        setToastMessage("Bottle not found with this UPC code");
        setToastType("error");
        setShowToast(true);
      }
    } catch (error) {
      console.error("Error finding bottle:", error);
      setToastMessage("Error scanning UPC code");
      setToastType("error");
      setShowToast(true);
    }
  };

  const handleAddBottle = async () => {
    if (!selectedBottle || newQuantity <= 0) return;

    // Check if bottle already exists in inventory
    if (existingBottleIds.includes(selectedBottle.id)) {
      setToastMessage("This bottle is already in the inventory. Please edit the existing entry.");
      setToastType("error");
      setShowToast(true);
      return;
    }

    try {
      await onAddBottle(selectedBottle, newQuantity, newCost);
      
      // Reset form but don't close modal - let user continue adding
      setSelectedBottle(null);
      setNewQuantity(1);
      setNewCost(undefined);
      setSearchTerm("");
      // Don't close modal or clear pending
      // onClose();
    } catch (error) {
      // Error handling is done in parent component
      console.error("Error adding bottle:", error);
    }
  };

  const handleAddAndContinue = () => {
    if (!selectedBottle || newQuantity <= 0) {
      setToastMessage("Please select a bottle and enter valid quantity");
      setToastType("error");
      setShowToast(true);
      return;
    }

    if (existingBottleIds.includes(selectedBottle.id)) {
      setToastMessage("This bottle is already in the inventory");
      setToastType("error");
      setShowToast(true);
      return;
    }

    // Check if bottle already in pending
    if (pendingBottles.some(pb => pb.bottle.id === selectedBottle.id)) {
      setToastMessage("This bottle is already in pending list");
      setToastType("error");
      setShowToast(true);
      return;
    }

    // Add to pending
    setPendingBottles(prev => [...prev, {
      bottle: selectedBottle,
      quantity: newQuantity,
      cost: newCost
    }]);

    // Reset form but keep availableBottles for easy sequential selection
    setSelectedBottle(null);
    setNewQuantity(1);
    setNewCost(undefined);
    // Don't clear searchTerm or availableBottles to allow quick multiple selections

    setToastMessage("Bottle added to pending list");
    setToastType("success");
    setShowToast(true);
  };

  const handleRemoveFromPending = (index: number) => {
    setPendingBottles(prev => prev.filter((_, i) => i !== index));
    setToastMessage("Bottle removed from pending list");
    setToastType("success");
    setShowToast(true);
  };

  const handleConfirmSinglePending = async (index: number) => {
    const item = pendingBottles[index];
    try {
      await onAddBottle(item.bottle, item.quantity, item.cost);
      setPendingBottles(prev => prev.filter((_, i) => i !== index));
      setToastMessage(`${item.bottle.name} added successfully`);
      setToastType("success");
      setShowToast(true);
      
      // Keep modal open - only close if no more pending bottles
      if (pendingBottles.length === 1) {
        setShowPendingModal(false);
      }
    } catch (error) {
      console.error("Error adding bottle:", error);
      setToastMessage(`Failed to add ${item.bottle.name}`);
      setToastType("error");
      setShowToast(true);
    }
  };

  const handleConfirmAllPending = () => {
    if (pendingBottles.length === 0) return;
    // Show confirmation dialog before processing
    setShowConfirmAllDialog(true);
  };

  const handleConfirmAllPendingExecute = async () => {
    if (pendingBottles.length === 0) return;

    setShowConfirmAllDialog(false);
    setIsProcessingAll(true);
    
    let successCount = 0;
    let failedCount = 0;
    const bottlesToProcess = [...pendingBottles]; // Create copy to process
    
    // Clear pending list immediately
    setPendingBottles([]);

    // Use direct save function if available (no confirmation dialogs)
    const saveFunction = onAddBottleDirect || onAddBottle;

    // Process each bottle sequentially
    for (let i = 0; i < bottlesToProcess.length; i++) {
      const item = bottlesToProcess[i];
      try {
        console.log(`Saving bottle ${i + 1}/${bottlesToProcess.length}:`, item.bottle.name);
        await saveFunction(item.bottle, item.quantity, item.cost);
        successCount++;
        console.log(`Successfully saved ${item.bottle.name}`);
      } catch (error) {
        console.error(`Error adding bottle ${item.bottle.name}:`, error);
        failedCount++;
      }
    }

    console.log(`Finished: ${successCount} success, ${failedCount} failed`);
    
    if (failedCount === 0) {
      setToastMessage(`${successCount} bottles added successfully`);
      setToastType("success");
    } else {
      setToastMessage(`${successCount} added, ${failedCount} failed`);
      setToastType("error");
    }
    setShowToast(true);
    setIsProcessingAll(false);

    // Close pending modal after processing
    setShowPendingModal(false);
  };

  const handleClose = () => {
    setSelectedBottle(null);
    setSearchTerm("");
    setNewQuantity(1);
    setNewCost(undefined);
    setPendingBottles([]);
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
          {/* Modal Header */}
          <div className="bg-[#092360] rounded-t-lg px-6 py-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <FaPlus className="text-xl" />
              <h3 className="text-xl font-bold">Add Bottles to Inventory</h3>
              {pendingBottles.length > 0 && (
                <button
                  onClick={() => setShowPendingModal(true)}
                  className="ml-2 px-3 py-1 bg-amber-500 hover:bg-amber-600 rounded-full text-sm font-semibold transition-colors flex items-center gap-2"
                >
                  <FaEye className="text-xs" />
                  {pendingBottles.length} pending
                </button>
              )}
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:text-gray-200 transition-colors text-2xl"
            >
              ×
            </button>
          </div>

          {/* Search and Scanners */}
          <div className="p-6 border-b border-gray-200 space-y-3">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bottles by name, brand, or barcode..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                autoFocus
              />
            </div>

            {/* Scanner Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setQrScannerOpen(true)}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <FaQrcode />
                <span className="text-sm font-medium">Scan QR</span>
              </button>
              <button
                onClick={() => setUpcScannerOpen(true)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <FaBarcode />
                <span className="text-sm font-medium">Scan UPC</span>
              </button>
            </div>
          </div>

          {/* Bottles List */}
          <div className="flex-1 overflow-y-auto p-6">
            {availableBottles.length > 0 ? (
              <div className="space-y-2">
                {availableBottles.map((bottle) => {
                  const isAlreadyInInventory = existingBottleIds.includes(bottle.id);
                  return (
                    <div
                      key={bottle.id}
                      onClick={() => !isAlreadyInInventory && setSelectedBottle(bottle)}
                      className={`p-3 border rounded-lg transition-all ${
                        isAlreadyInInventory
                          ? "border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed"
                          : selectedBottle?.id === bottle.id
                          ? "border-blue-500 bg-blue-50 cursor-pointer"
                          : "border-gray-200 hover:border-blue-300 hover:bg-gray-50 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {bottle.photo && (
                          <ImageView
                            src={bottle.photo}
                            alt={bottle.name}
                            className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
                            isBottle
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium truncate ${isAlreadyInInventory ? "text-gray-400" : "text-gray-900"}`}>
                            {bottle.name}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {bottle.brand} • {bottle.category}
                          </p>
                          {isAlreadyInInventory && (
                            <p className="text-xs text-amber-600 font-medium mt-1">
                              Already in inventory
                            </p>
                          )}
                        </div>
                        {!isAlreadyInInventory && selectedBottle?.id === bottle.id && (
                          <FaCheckCircle className="text-blue-600 text-xl flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <FaWineBottle className="text-6xl mb-4 opacity-20" />
                <p className="text-lg font-medium">
                  {searchTerm ? "No bottles found" : "Search for bottles to add"}
                </p>
              </div>
            )}
          </div>

          {/* Selected Bottle Details */}
          {selectedBottle && (
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center gap-4 mb-4">
                {selectedBottle.photo && (
                  <ImageView
                    src={selectedBottle.photo}
                    alt={selectedBottle.name}
                    className="h-16 w-16 rounded-lg object-cover flex-shrink-0"
                    isBottle
                  />
                )}
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{selectedBottle.name}</p>
                  <p className="text-sm text-gray-500">{selectedBottle.brand}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Cost (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newCost || ""}
                    onChange={(e) => setNewCost(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAddAndContinue}
                  disabled={!selectedBottle || newQuantity <= 0}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <FaPlus />
                  Add & Continue
                </button>
                <button
                  onClick={handleAddBottle}
                  disabled={!selectedBottle || newQuantity <= 0}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <FaCheckCircle />
                  Add to Inventory
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pending Bottles Modal */}
      <PhysicalInventoryPendingLoadsModal
        open={showPendingModal}
        onClose={() => setShowPendingModal(false)}
        pendingLoads={pendingBottles.map((item) => ({
          date: new Date().toISOString(),
          time: new Date().toLocaleTimeString(),
          quantity: item.quantity,
          id_bottle: item.bottle.id,
          cost: item.cost,
          bottleName: item.bottle.name,
          bottlePhoto: item.bottle.photo_path
        }))}
        onConfirmLoad={handleConfirmSinglePending}
        onCancelLoad={handleRemoveFromPending}
        onConfirmAll={handleConfirmAllPending}
        loading={false}
        selectedIndex={null}
      />

      {/* Toast */}
      {showToast && (
        <div className="fixed top-4 right-4 z-[90]">
          <div className={`${toastType === 'success' ? 'bg-green-600' : 'bg-red-600'} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2`}>
            {toastType === 'success' ? <FaCheckCircle /> : <FaTimes />}
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Confirm All Dialog */}
      <ConfirmDialog
        isOpen={showConfirmAllDialog}
        title="Confirm All Pending Bottles"
        message={`Are you sure you want to add all ${pendingBottles.length} pending bottles to the inventory? This action will process each bottle sequentially.`}
        confirmText="Yes, Add All"
        cancelText="Cancel"
        onConfirm={handleConfirmAllPendingExecute}
        onClose={() => setShowConfirmAllDialog(false)}
        type="info"
        isLoading={isProcessingAll}
      />

      {/* QR Scanner Modal */}
      <QrScannerModal
        open={qrScannerOpen}
        onClose={() => setQrScannerOpen(false)}
        onResult={handleQrScan}
      />

      {/* UPC Scanner Modal */}
      <UpcScannerModal
        open={upcScannerOpen}
        onClose={() => setUpcScannerOpen(false)}
        onResult={handleUpcScan}
      />
    </>
  );
};

export default PhysicalInventoryAddBottlesModal;
