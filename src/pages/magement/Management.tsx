import { useEffect, useState } from "react";
import { FaExclamationTriangle, FaSpinner } from "react-icons/fa";
import QRScanner from "@/components/ui/QrScanner";
import { useInventories } from "@/context/InventoryContext";
import { InventoryStatus } from "@/core/models/inventory";
import CheckoutFlow from "@/components/management/Checkout";
import CheckinFlow from "@/components/management/Checkin";
import StartScreen from "@/components/sensor/Start";

type ActionType = "checkout" | "checkin" | "broken" | "courtesy" | null;

export default function InventoryManagement({
}) {
  const { fecthInventory, loading } = useInventories();
  const [showScanner, setShowScanner] = useState(false);
  const [currentFlow, setCurrentFlow] = useState<ActionType>("checkout");
  const [actionType, setActionType] = useState<ActionType>(null);
  const [scannedInventory, setScannedInventory] = useState<any>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(2);

  const handleQRScan = async (inventoryId: string) => {
    setShowScanner(false);
    setError(null);

    try {
      const inventory = await fecthInventory(parseInt(inventoryId));
      setScannedInventory(inventory);

      // Determine flow automatically based on status
      if (
        inventory.status === InventoryStatus.NEW ||
        inventory.status === InventoryStatus.CHECK_IN
      ) {
        setCurrentFlow("checkout");
      } else if (inventory.status === InventoryStatus.CHECK_OUT) {
        setCurrentFlow("checkin");
      } else if (inventory.status === InventoryStatus.BROKEN) {
        setError("This bottle is already marked as broken");
        return;
      } else if (inventory.status === InventoryStatus.FINISHED) {
        setError("This bottle is already marked as finished");
        return;
      } else if (inventory.status === InventoryStatus.COURTESY) {
        setError("This bottle is already marked as courtesy");
        return;
      }

      setStep(2);
    } catch (err) {
      setError("Could not find the bottle in inventory");
      console.error(err);
    }
  };

  useEffect(() => {
    handleQRScan("81")
  }, [])

  const resetFlow = () => {
    setCurrentFlow(null);
    setScannedInventory(null);
    setActionType(null); // Reset actionType
    setError(null);
    setStep(1);
  };

  const handleSuccess = (action?: ActionType) => {
    if (action) {
      setActionType(action); // Guardar el actionType
    }
    setStep(1);
    setScannedInventory(null);
    setCurrentFlow(null);
  };

  return (
    <div className="flex z-50 p-4 bg-slate-900 h-full">
      <div className="mx-auto">
        <div className="bg-transparent">
          {/* Loader while processing */}
          {loading && (
            <div className="flex justify-center items-center h-[60vh] text-primary">
              <FaSpinner className="text-white text-4xl animate-spin" />
            </div>
          )}

          {/* Step 1: Initial Options */}
          {!loading && step === 1 && (
            <StartScreen
              onStartCamera={() => {
                setShowScanner(true);
              }}
              onFileSelect={() => { }}
              cameraError={null}
            />
          )}

          {/* Error Message */}
          {!loading && error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <FaExclamationTriangle className="text-red-500" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {/* Step 2+: Flow Components */}
          {!loading && currentFlow === "checkout" && scannedInventory && (
            <CheckoutFlow
              inventory={scannedInventory}
              onSuccess={(action) => {
                handleSuccess(action);
              }}
              onBack={resetFlow}
              step={step}
              setStep={(newStep) => {
                setStep(newStep);
                // Si va al step 3, establecer actionType basado en el botón presionado
                if (newStep === 3 && !actionType) {
                  // Determinar actionType basado en el contexto
                  setActionType("checkout"); // Valor por defecto
                }
              }}
              onSetActionType={setActionType}
              actionType={actionType as "checkout" | "courtesy"}
            />
          )}

          {!loading && currentFlow === "checkin" && scannedInventory && (
            <CheckinFlow
              inventory={scannedInventory}
              onSuccess={handleSuccess}
              onBack={resetFlow}
              step={step}
              setStep={setStep}
              onSetActionType={setActionType}
              actionType={actionType as "checkin" | "broken"}
            />
          )}
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScanner
        open={showScanner}
        onResult={handleQRScan}
        onClose={() => setShowScanner(false)}
        matcher={new RegExp(/inventory\/(\d+)/)}
      />
    </div>
  );
}
