import { useState } from "react";
import { FaExclamationTriangle, FaSpinner } from "react-icons/fa";
import QRScanner from "@/components/ui/QrScanner";
import { useInventories } from "@/context/InventoryContext";
import { StatusInventory } from "@/core/models/inventory";
import CheckoutFlow from "@/components/management/Checkout";
import CheckinFlow from "@/components/management/Checkin";
import StartScreen from "@/components/sensor/Start";

type FlowType = "checkout" | "checkin" | "broken" | "courtesy" | null;
type ActionType = "checkout" | "checkin" | "broken" | "courtesy" | null;

interface InventoryManagementProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function InventoryManagement({
  onClose,
  onSuccess,
}: InventoryManagementProps) {
  const { fecthInventory, loading } = useInventories();
  const [showScanner, setShowScanner] = useState(false);
  const [currentFlow, setCurrentFlow] = useState<FlowType>(null);
  const [actionType, setActionType] = useState<ActionType>(null); // Nuevo estado
  const [scannedInventory, setScannedInventory] = useState<any>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const handleQRScan = async (inventoryId: string) => {
    setShowScanner(false);
    setError(null);

    try {
      const inventory = await fecthInventory(parseInt(inventoryId));
      setScannedInventory(inventory);

      // Determine flow automatically based on status
      if (
        inventory.status === StatusInventory.NEW ||
        inventory.status === StatusInventory.CHECK_IN
      ) {
        setCurrentFlow("checkout");
      } else if (inventory.status === StatusInventory.CHECK_OUT) {
        setCurrentFlow("checkin");
      } else if (inventory.status === StatusInventory.BROKEN) {
        setError("This bottle is already marked as broken");
        return;
      } else if (inventory.status === StatusInventory.FINISHED) {
        setError("This bottle is already marked as finished");
        return;
      } else if (inventory.status === StatusInventory.COURTESY) {
        setError("This bottle is already marked as courtesy");
        return;
      }

      setStep(2);
    } catch (err) {
      setError("Could not find the bottle in inventory");
      console.error(err);
    }
  };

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
    onSuccess();
    onClose();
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
              onFileSelect={() => {}}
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
              actionType={actionType}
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
              actionType={actionType}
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
