import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaExclamationTriangle, FaSpinner } from "react-icons/fa";
import QRScanner from "@/components/ui/QrScanner";
import UpcScannerModal from "@/components/labels/UpcScannerModal";
import ScannerSelectionModal from "@/components/management/ScannerSelectionModal";
import { useInventories } from "@/context/InventoryContext";
import { InventoryStatus } from "@/core/models/inventory";
import CheckoutFlow from "@/components/management/Checkout";
import CheckinFlow from "@/components/management/Checkin";
import StartScreen from "@/components/sensor/Start";
import { useUser } from "@/hooks/useUser";
import { inventoryService } from "@/services/inventory";

type ActionType =
  | "checkout"
  | "checkin"
  | "broken"
  | "courtesy"
  | "restore"
  | null;

export default function InventoryManagement({}) {
  const { fecthInventory, loading } = useInventories();
  const { hasPermision } = useUser();
  const [showScannerSelection, setShowScannerSelection] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showUPCScanner, setShowUPCScanner] = useState(false);
  const [currentFlow, setCurrentFlow] = useState<ActionType>(null);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [scannedInventory, setScannedInventory] = useState<any>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const location = useLocation();
  const [autoConfirmCheckout, setAutoConfirmCheckout] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [emptyMode, setEmptyMode] = useState(false);
  const [brokenMode, setBrokenMode] = useState(false);
  const [courtesyMode, setCourtesyMode] = useState(false);
  const [recentBottles, setRecentBottles] = useState<any[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  // Función para cargar las últimas botellas según el modo
  const fetchRecentBottles = async (mode: 'transfer' | 'empty') => {
    setLoadingRecent(true);
    try {
      const status = mode === 'transfer' ? 'CHECK_OUT' : 'FINISHED';
      const response = await inventoryService.getInventories({
        status,
        page: 1,
        limit: 10,
        sortBy: 'updatedAt-desc',
      });
      
      setRecentBottles(response.items || []);
      return response;
    } catch (err) {
      console.error('Error fetching recent bottles:', err);
      setRecentBottles([]);
    } finally {
      setLoadingRecent(false);
    }
  };

  // Al iniciar, verificar si estamos en modo transfer o measure
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get("mode");

    if (mode === "transfer") {
      // Activar modo de autoconfirmar checkout
      setAutoConfirmCheckout(true);
      // Abrir el selector de scanner automáticamente
      setShowScannerSelection(true);
      // Cargar últimas 10 botellas transferidas
      fetchRecentBottles('transfer');
    } else if (mode === "measure") {
      setMeasureMode(true);
      setShowScannerSelection(true);
    } else if (mode === "empty") {
      // Nueva lógica para el modo empty
      setShowScannerSelection(true);
      // Crear estado para seguimiento de modo empty
      setEmptyMode(true);
      // Cargar últimas 10 botellas vacías
      fetchRecentBottles('empty');
    } else if (mode === "broken") {
      // Nueva lógica para el modo broken
      setShowScannerSelection(true);
      setBrokenMode(true);
    } else if (mode === "courtesy") {
      // Nueva lógica para el modo courtesy
      setShowScannerSelection(true);
      setCourtesyMode(true);
    }
  }, [location]);

  const handleQRScan = async (inventoryId: string) => {
    setShowQRScanner(false);
    setError(null);

    try {
      const inventory = await fecthInventory(parseInt(inventoryId));
      setScannedInventory(inventory);

      if (courtesyMode) {
        // Forzar flujo de checkout para marcar como cortesía
        setCurrentFlow("checkout");
        setActionType("courtesy");
        setStep(2); // Ir al paso donde se confirma la cortesía
      } else if (brokenMode) {
        // Forzar flujo de checkin para marcar como rota con foto
        setCurrentFlow("checkin");
        setActionType("broken");
        setStep(2); // Cambiado de 3 a 2 para iniciar el flujo correctamente
      } else if (emptyMode) {
        // Para empty, ir directo al paso 2 donde se ejecutará automáticamente
        setCurrentFlow("checkin");
        setActionType("checkin");
        setStep(2);
      } else if (measureMode) {
        // Código existente...
        setCurrentFlow("checkin");
        setActionType("checkin");
        setStep(3);
      } else if (
        inventory.status === InventoryStatus.NEW ||
        inventory.status === InventoryStatus.CHECK_IN
      ) {
        setCurrentFlow("checkout");

        // Si estamos en modo transfer, avanzar directamente al paso de confirmación
        if (autoConfirmCheckout) {
          setStep(2);
        }
      } else if (inventory.status === InventoryStatus.CHECK_OUT) {
        setCurrentFlow("checkin");
      } else if (
        inventory.status === InventoryStatus.BROKEN &&
        !hasPermision({ action: "broken", resource: "inventory" })
      ) {
        setError("This bottle is already marked as broken");
        return;
      } else if (inventory.status === InventoryStatus.FINISHED) {
        setError("This bottle is already marked as finished");
        return;
      } else if (
        inventory.status === InventoryStatus.COURTESY &&
        !hasPermision({ action: "courtesy", resource: "inventory" })
      ) {
        setError("This bottle is already marked as courtesy");
        return;
      } else if (
        (inventory.status === InventoryStatus.COURTESY &&
          hasPermision({ action: "courtesy", resource: "inventory" })) ||
        (inventory.status === InventoryStatus.BROKEN &&
          hasPermision({ action: "broken", resource: "inventory" }))
      ) {
        setCurrentFlow("checkin");
        return;
      }

      setStep(2);
    } catch (err) {
      setError("Could not find the bottle in inventory");
      console.error(err);
    }
  };

  const handleUPCScan = async (barcode: string) => {
    setShowUPCScanner(false);
    setError(null);

    try {
      // El barcode es el ID del inventario
      const inventory = await fecthInventory(parseInt(barcode));
      setScannedInventory(inventory);

      if (courtesyMode) {
        setCurrentFlow("checkout");
        setActionType("courtesy");
        setStep(2);
      } else if (brokenMode) {
        setCurrentFlow("checkin");
        setActionType("broken");
        setStep(2);
      } else if (emptyMode) {
        setCurrentFlow("checkin");
        setActionType("checkin");
        setStep(2);
      } else if (measureMode) {
        setCurrentFlow("checkin");
        setActionType("checkin");
        setStep(3);
      } else if (
        inventory.status === InventoryStatus.NEW ||
        inventory.status === InventoryStatus.CHECK_IN
      ) {
        setCurrentFlow("checkout");

        if (autoConfirmCheckout) {
          setStep(2);
        }
      } else if (inventory.status === InventoryStatus.CHECK_OUT) {
        setCurrentFlow("checkin");
      } else if (
        inventory.status === InventoryStatus.BROKEN &&
        !hasPermision({ action: "broken", resource: "inventory" })
      ) {
        setError("This bottle is already marked as broken");
        return;
      } else if (inventory.status === InventoryStatus.FINISHED) {
        setError("This bottle is already marked as finished");
        return;
      } else if (
        inventory.status === InventoryStatus.COURTESY &&
        !hasPermision({ action: "courtesy", resource: "inventory" })
      ) {
        setError("This bottle is already marked as courtesy");
        return;
      } else if (
        (inventory.status === InventoryStatus.COURTESY &&
          hasPermision({ action: "courtesy", resource: "inventory" })) ||
        (inventory.status === InventoryStatus.BROKEN &&
          hasPermision({ action: "broken", resource: "inventory" }))
      ) {
        setCurrentFlow("checkin");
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
    setStep(1);
    setScannedInventory(null);
    setCurrentFlow(null);
  };

  return (
    <div className="flex z-50 p-4 bg-slate-900 min-h-screen">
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
            <>
              <StartScreen
                onStartCamera={() => {
                  setShowScannerSelection(true);
                }}
                onFileSelect={() => {}}
                cameraError={null}
              />

              {/* Recent Bottles Section - Only for transfer and empty modes */}
              {(autoConfirmCheckout || emptyMode) && (
                <div className="mt-6 bg-white rounded-lg shadow-md p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {autoConfirmCheckout ? 'Recent Transfers' : 'Recent Empty Bottles'}
                    </h3>
                    {loadingRecent && (
                      <FaSpinner className="text-accent animate-spin" />
                    )}
                  </div>

                  {recentBottles.length > 0 ? (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {recentBottles.map((inventory) => (
                        <div
                          key={inventory.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            {inventory.bottle?.photo && (
                              <img
                                src={inventory.bottle.photo}
                                alt={inventory.bottle.name}
                                className="w-12 h-12 object-cover rounded"
                              />
                            )}
                            <div>
                              <p className="font-medium text-gray-800">
                                {inventory.bottle?.name || 'Unknown Bottle'}
                              </p>
                              <p className="text-sm text-gray-500">
                                ID: {inventory.id} • {inventory.bottle?.brand || ''} • {inventory.bottle?.milliliters}ml
                              </p>
                              {inventory.station && (
                                <p className="text-xs text-gray-400">
                                  Station: {inventory.station.name}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">
                              {new Date(inventory.updatedAt).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(inventory.updatedAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    !loadingRecent && (
                      <p className="text-gray-500 text-center py-4">
                        No recent {autoConfirmCheckout ? 'transfers' : 'empty bottles'} found
                      </p>
                    )
                  )}
                </div>
              )}
            </>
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
              autoConfirm={autoConfirmCheckout}
              autoCourtesy={courtesyMode}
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
              actionType={actionType as "checkin" | "broken" | "restore"}
              autoStartMeasure={measureMode}
              autoEmpty={emptyMode}
              autoBroken={brokenMode}
            />
          )}
        </div>
      </div>

      {/* Scanner Selection Modal */}
      <ScannerSelectionModal
        open={showScannerSelection}
        onClose={() => setShowScannerSelection(false)}
        onSelectQR={() => {
          setShowScannerSelection(false);
          setShowQRScanner(true);
        }}
        onSelectUPC={() => {
          setShowScannerSelection(false);
          setShowUPCScanner(true);
        }}
      />

      {/* QR Scanner Modal */}
      <QRScanner
        open={showQRScanner}
        onResult={handleQRScan}
        onClose={() => setShowQRScanner(false)}
        matcher={new RegExp(/inventory\/(\d+)/)}
      />

      {/* UPC Scanner Modal */}
      <UpcScannerModal
        open={showUPCScanner}
        onResult={handleUPCScan}
        onClose={() => setShowUPCScanner(false)}
      />
    </div>
  );
}
