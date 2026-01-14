import { FaArrowLeft, FaCheckCircle, FaSpinner } from "react-icons/fa";
import { useInventories } from "@/context/InventoryContext";
import { InventoryStatus, type Inventory } from "@/core/models/inventory";
import { useState, useEffect } from "react";
import ImageView from "../ui/ImageView";
import { useUser } from "@/hooks/useUser";
import { useStations } from "@/context/StationContext";

interface CheckoutFlowProps {
  inventory: Inventory;
  onSuccess: (actionType: "checkout" | "courtesy") => void;
  onBack: () => void;
  step: number;
  setStep: (step: number) => void;
  onSetActionType: (actionType: "checkout" | "courtesy") => void; // Nueva prop
  actionType?: "checkout" | "courtesy" | null;
  autoConfirm?: boolean; // Nueva prop
  autoCourtesy?: boolean; // Nueva prop
  isBulkTransfer?: boolean; // Para indicar transferencia masiva
  bulkCount?: number; // Cantidad de botellas a transferir
  onBulkTransfer?: (stationId: number) => Promise<void>; // Callback para transferencia masiva
}

export default function CheckoutFlow({
  inventory,
  onSuccess,
  onBack,
  step,
  setStep,
  actionType,
  onSetActionType,
  autoConfirm = false,
  autoCourtesy = false,
  isBulkTransfer = false,
  bulkCount = 0,
  onBulkTransfer,
}: CheckoutFlowProps) {
  const { checkoutInventory, courtesyInventory } = useInventories();
  const { hasPermision } = useUser();
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [loadingCourtesy, setLoadingCourtesy] = useState(false);

  const { stations, fetchStations, isLoading: stationsLoading } = useStations();
  const [showStationDialog, setShowStationDialog] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<number | null>(
    null
  );
  useEffect(() => {
    fetchStations().catch(() => {});
  }, []);

  const handleCheckout = async () => {
    onSetActionType("checkout");
    setShowStationDialog(true);
    setLoadingCheckout(true);
  };

  const performCheckout = async () => {
    setLoadingCheckout(true);
    try {
      // Si es transferencia masiva, usar la función específica
      if (isBulkTransfer && onBulkTransfer && selectedStationId) {
        await onBulkTransfer(selectedStationId);
        setStep(3);
        setTimeout(() => {
          onSuccess("checkout");
        }, 2000);
      } else {
        // Checkout normal de una sola botella
        const res = await checkoutInventory(inventory.id, selectedStationId!);
        setStep(3);
        setTimeout(() => {
          onSuccess("checkout");
        }, 2000);
        return res;
      }
    } catch (error) {
      try {
        if (!isBulkTransfer) {
          await checkoutInventory(inventory.id, selectedStationId!);
          setStep(3);
          setTimeout(() => {
            onSuccess("checkout");
          }, 2000);
        }
      } catch (err) {
        console.error("Checkout failed:", err);
      }
    } finally {
      setLoadingCheckout(false);
      setShowStationDialog(false);
    }
  };

  const handleCourtesy = async () => {
    onSetActionType("courtesy");
    setLoadingCourtesy(true);
    try {
      await courtesyInventory(inventory.id);
      setStep(3);
      setTimeout(() => {
        onSuccess("courtesy");
      }, 2000);
    } catch (error) {
      console.error("Courtesy failed:", error);
    } finally {
      setLoadingCourtesy(false);
    }
  };

  // Efecto para auto-confirmar el checkout si autoConfirm es true
  useEffect(() => {
    if (autoConfirm && step === 2 && !loadingCheckout && !loadingCourtesy) {
      // Dar un pequeño retraso para que se renderice la UI
      const timer = setTimeout(() => {
        handleCheckout();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [autoConfirm, step, loadingCheckout, loadingCourtesy]);

  // Autoseleccionar la primera estación cuando se abra el diálogo si estamos en modo autoConfirm
  useEffect(() => {
    if (
      autoConfirm &&
      showStationDialog &&
      stations.length > 0 &&
      !selectedStationId
    ) {
      // Seleccionar automáticamente la primera estación
      setSelectedStationId(stations[0].id ?? null);

      // Auto-confirmar después de un breve retraso
      const timer = setTimeout(() => {
        performCheckout();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [autoConfirm, showStationDialog, stations, selectedStationId]);

  // Añadir nuevo useEffect para auto-courtesy
  useEffect(() => {
    if (
      autoCourtesy &&
      !loadingCourtesy &&
      !loadingCheckout &&
      step === 2 &&
      inventory.status === "NEW"
    ) {
      // Verificar permisos
      if (hasPermision({ action: "courtesy", resource: "inventory" })) {
        // Dar un pequeño retraso para que se renderice la UI
        const timer = setTimeout(() => {
          handleCourtesy();
        }, 500);

        return () => clearTimeout(timer);
      }
    }
  }, [autoCourtesy, step, loadingCourtesy, loadingCheckout, inventory?.status]);

  if (step === 3) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <FaCheckCircle className="text-6xl mx-auto mb-4 text-green-500 animate-bounce" />
          <h3 className="text-xl font-bold mb-2 text-green-700">
            {actionType === "checkout"
              ? "Checkout Successful!"
              : actionType === "courtesy"
              ? "Courtesy Recorded!"
              : "Operation Successful!"}
          </h3>
          <p className="text-gray-600">
            {actionType === "checkout"
              ? "The bottle has been checked out from inventory"
              : actionType === "courtesy"
              ? "The bottle has been marked as courtesy and removed from inventory"
              : "The operation completed successfully"}
          </p>
        </div>
        <div className="border rounded-lg p-4 bg-green-50 border-green-200">
          <p className="text-sm text-green-800">
            <strong>{inventory.bottle?.name}</strong>{" "}
            {actionType === "checkout"
              ? "is now checked out"
              : actionType === "courtesy"
              ? "marked as courtesy"
              : "operation completed"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-[70vw]">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex text-primary items-center text-gray-600 hover:text-gray-800 transition-colors"
      >
        <FaArrowLeft className="mr-2" />
        Back to options
      </button>

      {/* Bottle Info */}
      <div className="bg-white border border-blue-200 rounded-xl p-4">
        <h3 className="text-lg font-bold text-blue-900 mb-2">
          Bottle Information
          {isBulkTransfer && bulkCount > 0 && (
            <span className="ml-2 text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              Bulk Transfer: {bulkCount} bottles
            </span>
          )}
        </h3>
        <div className="space-y-2">
          <div className="">
            {inventory.bottle?.photo && (
              <ImageView
                src={inventory.bottle.photo}
                alt={inventory.bottle?.name || "Bottle"}
                className="mx-auto max-h-40 object-contain"
              />
            )}
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Bottle:</span>
            <span className="font-medium text-blue-900">
              {inventory.bottle?.name}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Brand:</span>
            <span className="font-medium text-blue-900">
              {inventory.bottle?.brand}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Current Status:</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {InventoryStatus[inventory.status].replace("_", " ")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Station:</span>
            <span className="font-medium text-blue-900">
              {inventory.station?.type || "N/A"}
            </span>
          </div>
        </div>
      </div>

      {/* Confirm Buttons */}
      {/* {hasPermision({
        action: "checkout",
        resource: "inventory",
      }) && (
        <Button
          type="button"
          variant="primary"
          size="lg"
          loading={loadingCheckout}
          onClick={handleCheckout}
          className="w-full"
          disabled={loadingCheckout || loadingCourtesy}
        >
          {loadingCheckout ? (
            <>
              <FaSpinner className="animate-spin mr-2" />
              Processing Checkout...
            </>
          ) : (
            "Confirm Checkout"
          )}
        </Button>
      )}

      {inventory.status === "NEW" &&
        hasPermision({
          action: "courtesy",
          resource: "inventory",
        }) && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            loading={loadingCourtesy}
            onClick={handleCourtesy}
            className="w-full"
            disabled={loadingCheckout || loadingCourtesy}
          >
            {loadingCourtesy ? (
              <>
                <FaSpinner className="animate-spin mr-2" />
                Processing Courtesy...
              </>
            ) : (
              "Mark as Courtesy"
            )}
          </Button>
        )} */}

      {showStationDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Select Outlet</h3>

            <div className="space-y-2 max-h-56 overflow-auto mb-4">
              {stationsLoading ? (
                <div className="text-center py-6">
                  <FaSpinner className="animate-spin mx-auto text-gray-500" />
                </div>
              ) : stations.length === 0 ? (
                <p className="text-sm text-gray-500">No Outlets available.</p>
              ) : (
                stations.map((s) => (
                  <label
                    key={s.id}
                    className={`flex items-center p-2 rounded-lg cursor-pointer border ${
                      selectedStationId === s.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-transparent"
                    }`}
                  >
                    <input
                      type="radio"
                      name="station"
                      value={s.id}
                      checked={selectedStationId === s.id}
                      onChange={() => setSelectedStationId(s.id ?? null)}
                      className="mr-3"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">{s.type}</div>
                    </div>
                  </label>
                ))
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowStationDialog(false);
                  setSelectedStationId(null);
                }}
                className="px-4 py-2 rounded-md bg-gray-100 hover:bg-gray-200"
              >
                Cancel
              </button>

              <button
                onClick={performCheckout}
                disabled={selectedStationId === null}
                className={`px-4 py-2 rounded-md text-white ${
                  selectedStationId
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-blue-300 cursor-not-allowed"
                }`}
              >
                Confirm and send{" "}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
