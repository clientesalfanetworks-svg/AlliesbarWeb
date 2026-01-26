import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaExclamationTriangle, FaSpinner } from "react-icons/fa";
import QRScanner from "@/components/ui/QrScanner";
import UpcScannerModal from "@/components/labels/UpcScannerModal";
import ScannerSelectionModal from "@/components/management/ScannerSelectionModal";
import CategorySelectionModal from "@/components/management/CategorySelectionModal";
import BottleSelectionModal from "@/components/management/BottleSelectionModal";
import { useInventories } from "@/context/InventoryContext";
import { InventoryStatus } from "@/core/models/inventory";
import { CategoryBottleClient } from "@/core/models/bottle";
import CheckoutFlow from "@/components/management/Checkout";
import CheckinFlow from "@/components/management/Checkin";
import StartScreen from "@/components/sensor/Start";
import { useUser } from "@/hooks/useUser";
import { inventoryService } from "@/services/inventory";
import { Toast } from "@/components/ui/Toast";

type ActionType =
  | "checkout"
  | "checkin"
  | "broken"
  | "courtesy"
  | "restore"
  | null;

export default function InventoryManagement({}) {
  const { fecthInventory, loading, fetchPaginatedInventories } = useInventories();
  const { hasPermision } = useUser();
  const [showScannerSelection, setShowScannerSelection] = useState(false);
  const [showCategorySelection, setShowCategorySelection] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showUPCScanner, setShowUPCScanner] = useState(false);
  const [showBottleSelection, setShowBottleSelection] = useState(false);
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
  
  // Estados para el nuevo flujo de UPC con selección múltiple
  const [selectedCategory, setSelectedCategory] = useState<CategoryBottleClient | null>(null);
  const [scannedBarcode, setScannedBarcode] = useState<string>("");
  const [bottleSearchResults, setBottleSearchResults] = useState<any[]>([]);
  const [bottlePagination, setBottlePagination] = useState<any>(null);
  const [loadingBottles, setLoadingBottles] = useState(false);

  // Estado para Toast
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
  } | null>(null);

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

    // Limpiar todo el estado anterior cuando cambie el modo
    setShowBottleSelection(false);
    setBottleSearchResults([]);
    setBottlePagination(null);
    setScannedBarcode("");
    setSelectedCategory(null);
    delete (window as any).selectedBottlesForTransfer;
    delete (window as any).selectedBottlesForEmpty;
    
    // Resetear todos los modos
    setAutoConfirmCheckout(false);
    setMeasureMode(false);
    setEmptyMode(false);
    setBrokenMode(false);
    setCourtesyMode(false);

    if (mode === "transfer") {
      // Activar modo de autoconfirmar checkout
      setAutoConfirmCheckout(true);
      
      // Verificar qué tipo de scanner abrir
      const scanQr = searchParams.get("scanqr");
      const scanUpc = searchParams.get("scanUpc");
      const scanUpcBR = searchParams.get("scanUpcBR");
      const scanUpcWN = searchParams.get("scanUpcWN");
      
      if (scanQr === "true") {
        // Abrir QR scanner directamente
        setShowQRScanner(true);
      } else if (scanUpc === "true") {
        // Abrir UPC scanner con selector de categoría
        setShowCategorySelection(true);
      } else if (scanUpcBR === "true") {
        // Abrir UPC scanner con categoría BEER pre-seleccionada
        setSelectedCategory(CategoryBottleClient.BEER);
        setShowUPCScanner(true);
      } else if (scanUpcWN === "true") {
        // Abrir UPC scanner con categoría WINE pre-seleccionada
        setSelectedCategory(CategoryBottleClient.WINE);
        setShowUPCScanner(true);
      } else {
        // Comportamiento por defecto: mostrar selector de scanner
        setShowScannerSelection(true);
      }
      
      // Cargar últimas 10 botellas transferidas
      fetchRecentBottles('transfer');
    } else if (mode === "measure") {
      setMeasureMode(true);
      // Abrir QR scanner directamente para measure
      setShowQRScanner(true);
    } else if (mode === "empty") {
      // Nueva lógica para el modo empty
      setEmptyMode(true);
      
      // Verificar qué tipo de scanner abrir
      const scanQr = searchParams.get("scanqr");
      const scanUpc = searchParams.get("scanUpc");
      const scanUpcBR = searchParams.get("scanUpcBR");
      const scanUpcWN = searchParams.get("scanUpcWN");
      
      if (scanQr === "true") {
        // Abrir QR scanner directamente
        setShowQRScanner(true);
      } else if (scanUpc === "true") {
        // Abrir UPC scanner con selector de categoría
        setShowCategorySelection(true);
      } else if (scanUpcBR === "true") {
        // Abrir UPC scanner con categoría BEER pre-seleccionada
        setSelectedCategory(CategoryBottleClient.BEER);
        setShowUPCScanner(true);
      } else if (scanUpcWN === "true") {
        // Abrir UPC scanner con categoría WINE pre-seleccionada
        setSelectedCategory(CategoryBottleClient.WINE);
        setShowUPCScanner(true);
      } else {
        // Comportamiento por defecto: mostrar selector de scanner
        setShowScannerSelection(true);
      }
      
      // Cargar últimas 10 botellas vacías
      fetchRecentBottles('empty');
    } else if (mode === "broken") {
      // Abrir QR scanner directamente para broken
      setBrokenMode(true);
      setShowQRScanner(true);
    } else if (mode === "courtesy") {
      // Abrir QR scanner directamente para courtesy
      setCourtesyMode(true);
      setShowQRScanner(true);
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
        inventory.status === InventoryStatus.CHECK_IN ||
        inventory.status === InventoryStatus.CHECK_OUT // Permitir checkout desde CHECK_OUT
      ) {
        setCurrentFlow("checkout");

        // Si estamos en modo transfer, avanzar directamente al paso de confirmación
        if (autoConfirmCheckout) {
          setStep(2);
        }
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

    // Si está en modo transfer o empty y tiene categoría, usar flujo de búsqueda múltiple
    if ((autoConfirmCheckout || emptyMode) && selectedCategory) {
      return handleUPCScanWithCategory(barcode);
    }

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
        inventory.status === InventoryStatus.CHECK_IN ||
        inventory.status === InventoryStatus.CHECK_OUT // Permitir checkout desde CHECK_OUT
      ) {
        setCurrentFlow("checkout");

        if (autoConfirmCheckout) {
          setStep(2);
        }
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
    setActionType(null);
    setError(null);
    setStep(1);
    // Limpiar completamente el estado del modal de selección
    setShowBottleSelection(false);
    setBottleSearchResults([]);
    setBottlePagination(null);
    setScannedBarcode("");
    setSelectedCategory(null);
    // Limpiar las selecciones temporales
    delete (window as any).selectedBottlesForTransfer;
    delete (window as any).selectedBottlesForEmpty;
  };

  const handleSuccess = (action?: ActionType) => {
    if (action) {
      setActionType(action);
    }
    setStep(1);
    setScannedInventory(null);
    setCurrentFlow(null);
  };

  // Nuevas funciones para transferencia masiva
  const handleCategorySelect = (category: "WINE" | "BEER") => {
    setSelectedCategory(category === "WINE" ? CategoryBottleClient.WINE : CategoryBottleClient.BEER);
    setShowCategorySelection(false);
    setShowUPCScanner(true);
  };

  const handleUPCScanWithCategory = async (barcode: string) => {
    setShowUPCScanner(false);
    setScannedBarcode(barcode);
    setError(null);
    setLoadingBottles(true);
    
    try {
      // Primera búsqueda: con el barcode tal cual se leyó
      const filters: any = {
        barcode: barcode || undefined,
        category: selectedCategory || undefined,
        activatePaginated: true,
        page: 1,
        limit: 20,
      };
      
      let result = await fetchPaginatedInventories(filters);

      // Si no encontró resultados y el barcode empieza con 0, intentar sin los ceros iniciales
      if ((!result.items || result.items.length === 0) && barcode.startsWith('0')) {
        // Quitar todos los ceros iniciales
        const barcodeWithoutLeadingZeros = barcode.replace(/^0+/, '');
        
        if (barcodeWithoutLeadingZeros && barcodeWithoutLeadingZeros !== barcode) {
          
          const filtersWithoutZeros: any = {
            barcode: barcodeWithoutLeadingZeros,
            category: selectedCategory || undefined,
            activatePaginated: true,
            page: 1,
            limit: 20,
          };
          
          result = await fetchPaginatedInventories(filtersWithoutZeros);
          
          // Actualizar el barcode guardado con el que funcionó
          if (result.items && result.items.length > 0) {
            setScannedBarcode(barcodeWithoutLeadingZeros);
          }
        }
      }

      setBottleSearchResults(result.items || []);
      setBottlePagination(result.pagination || null);
      
      if (result.items && result.items.length > 0) {
        setShowBottleSelection(true);
      } else {
        setError(`No bottles found with barcode: ${barcode}`);
      }
    } catch (err) {
      console.error("Error fetching bottles:", err);
      setError("Error loading bottles with barcode: " + barcode);
    } finally {
      setLoadingBottles(false);
    }
  };

  const handlePageChange = async (page: number) => {
    setLoadingBottles(true);
    
    try {
      const filters: any = {
        barcode: scannedBarcode || undefined,
        category: selectedCategory || undefined,
        activatePaginated: true,
        page,
        limit: 20,
      };
      const result = await fetchPaginatedInventories(filters);

      setBottleSearchResults(result.items || []);
      setBottlePagination(result.pagination || null);
    } catch (err) {
      console.error("Error changing page:", err);
      setError("Error loading page " + page);
    } finally {
      setLoadingBottles(false);
    }
  };

  const handleConfirmSelection = async (selectedIds: number[]) => {
    setShowBottleSelection(false);

    if (selectedIds.length === 0) {
      setError("No bottles selected");
      return;
    }

    // Si selectedIds contiene [-1], significa "todas las botellas"
    if (selectedIds[0] === -1) {
      setLoadingBottles(true);
      const allBottles: any[] = [];
      const totalPages = bottlePagination.totalPages;

      try {
        for (let page = 1; page <= totalPages; page++) {
          const filters: any = {
            barcode: scannedBarcode || undefined,
            category: selectedCategory || undefined,
            activatePaginated: true,
            page,
            limit: 20,
          };
          
          const result = await fetchPaginatedInventories(filters);
          allBottles.push(...(result.items || []));
        }

        // Preparar para transferencia masiva o proceso masivo de empty
        const allIds = allBottles.map((b) => b.id);
        
        // Guardar en el estado para procesamiento posterior
        if (emptyMode) {
          (window as any).selectedBottlesForEmpty = allIds;
        } else {
          (window as any).selectedBottlesForTransfer = allIds;
        }
        
        // Usar el primer item para el flujo correspondiente
        setScannedInventory(allBottles[0]);
        
        if (emptyMode) {
          setCurrentFlow("checkin");
          setActionType("checkin");
        } else {
          setCurrentFlow("checkout");
        }
        
        setStep(2);
      } catch (err) {
        console.error("Error loading all pages:", err);
        setError("Error loading all bottles");
      } finally {
        setLoadingBottles(false);
      }
    } else {
      // Solo las seleccionadas
      const selectedBottles = bottleSearchResults.filter((b) => 
        selectedIds.includes(b.id)
      );
      
      if (selectedBottles.length === 0) {
        setError("Selected bottles not found");
        return;
      }

      // Guardar IDs para procesamiento masivo
      if (emptyMode) {
        (window as any).selectedBottlesForEmpty = selectedIds;
      } else {
        (window as any).selectedBottlesForTransfer = selectedIds;
      }
      
      // Usar el primer item para el flujo correspondiente
      setScannedInventory(selectedBottles[0]);
      
      if (emptyMode) {
        setCurrentFlow("checkin");
        setActionType("checkin");
      } else {
        setCurrentFlow("checkout");
      }
      
      setStep(2);
    }
  };

  const handleBulkTransfer = async (stationId: number) => {
    const bottleIds = (window as any).selectedBottlesForTransfer || [];
    
    if (bottleIds.length === 0) {
      return;
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    setLoadingBottles(true);

    for (const bottleId of bottleIds) {
      try {
        await inventoryService.checkoutInventory(bottleId, stationId);
        successCount++;
      } catch (err: any) {
        console.error(`Error transferring bottle ${bottleId}:`, err);
        errorCount++;
        errors.push(`Bottle ${bottleId}: ${err.message || 'Unknown error'}`);
      }
    }

    setLoadingBottles(false);

    // Limpiar el estado temporal
    delete (window as any).selectedBottlesForTransfer;

    // Mostrar resultado con Toast
    if (errorCount === 0) {
      setToast({
        message: `✅ Successfully transferred ${successCount} bottle${successCount !== 1 ? 's' : ''}`,
        type: 'success'
      });
    } else {
      const errorMessage = `Transferred ${successCount} bottle${successCount !== 1 ? 's' : ''}, but ${errorCount} failed. ${
        errors.length > 0 ? `First error: ${errors[0]}` : ''
      }`;
      setToast({
        message: errorMessage,
        type: 'warning'
      });
    }

    // Reset y recargar botellas recientes
    resetFlow();
    if (autoConfirmCheckout) {
      fetchRecentBottles('transfer');
    }
  };

  const handleBulkEmpty = async () => {
    const bottleIds = (window as any).selectedBottlesForEmpty || [];
    
    if (bottleIds.length === 0) {
      return;
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    setLoadingBottles(true);

    for (const bottleId of bottleIds) {
      try {
        // Marcar como checkin con nivel 0 (vacía)
        await inventoryService.checkinInventory(bottleId, {
          reading_type: "MANUAL",
          levelDetected: 0
        });
        successCount++;
      } catch (err: any) {
        console.error(`Error marking bottle ${bottleId} as empty:`, err);
        errorCount++;
        errors.push(`Bottle ${bottleId}: ${err.message || 'Unknown error'}`);
      }
    }

    setLoadingBottles(false);

    // Limpiar el estado temporal
    delete (window as any).selectedBottlesForEmpty;

    // Mostrar resultado con Toast
    if (errorCount === 0) {
      setToast({
        message: `✅ Successfully marked ${successCount} bottle${successCount !== 1 ? 's' : ''} as empty`,
        type: 'success'
      });
    } else {
      const errorMessage = `Marked ${successCount} bottle${successCount !== 1 ? 's' : ''} as empty, but ${errorCount} failed. ${
        errors.length > 0 ? `First error: ${errors[0]}` : ''
      }`;
      setToast({
        message: errorMessage,
        type: 'warning'
      });
    }

    // Reset y recargar botellas recientes
    resetFlow();
    if (emptyMode) {
      fetchRecentBottles('empty');
    }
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
                <div className="mt-6 bg-white rounded-2xl shadow-2xl overflow-hidden">
                  {/* Header with gradient background */}
                  <div className="relative h-20 bg-navy-700">
                    <div className="absolute inset-0 backdrop-blur-sm bg-black/10 flex items-center justify-between px-4">
                      <h3 className="text-lg font-semibold text-white">
                        {autoConfirmCheckout ? 'Recent Transfers' : 'Recent Empty Bottles'}
                      </h3>
                      {loadingRecent && (
                        <FaSpinner className="text-white animate-spin" />
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {recentBottles.length > 0 ? (
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {recentBottles.map((inventory) => (
                          <div
                            key={inventory.id}
                            className="flex items-center justify-between p-3 bg-accent/5 rounded-lg hover:bg-accent/10 transition-colors border border-accent/10"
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
                                <p className="text-sm text-gray-600">
                                  ID: {inventory.id} • {inventory.bottle?.brand || ''} • {inventory.bottle?.milliliters}ml
                                </p>
                                {inventory.station && (
                                  <p className="text-xs text-accent">
                                    Station: {inventory.station.name}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-600">
                                {new Date(inventory.updatedAt).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-gray-500">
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
              isBulkTransfer={!!(window as any).selectedBottlesForTransfer}
              bulkCount={(window as any).selectedBottlesForTransfer?.length || 0}
              onBulkTransfer={handleBulkTransfer}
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
              isBulkEmpty={!!(window as any).selectedBottlesForEmpty}
              bulkCount={(window as any).selectedBottlesForEmpty?.length || 0}
              onBulkEmpty={handleBulkEmpty}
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
          // Si estamos en modo transfer o empty, mostrar selector de categoría primero
          if (autoConfirmCheckout || emptyMode) {
            setShowCategorySelection(true);
          } else {
            setShowUPCScanner(true);
          }
        }}
      />

      {/* Category Selection Modal */}
      <CategorySelectionModal
        open={showCategorySelection}
        onClose={() => {
          setShowCategorySelection(false);
          setSelectedCategory(null);
        }}
        onSelectCategory={handleCategorySelect}
      />

      {/* Bottle Selection Modal */}
      <BottleSelectionModal
        open={showBottleSelection}
        onClose={() => {
          setShowBottleSelection(false);
          setBottleSearchResults([]);
          setBottlePagination(null);
          setScannedBarcode("");
          setSelectedCategory(null);
          // Limpiar selecciones temporales
          delete (window as any).selectedBottlesForTransfer;
          delete (window as any).selectedBottlesForEmpty;
        }}
        bottles={bottleSearchResults}
        pagination={bottlePagination}
        loading={loadingBottles}
        onPageChange={handlePageChange}
        onConfirmSelection={handleConfirmSelection}
        mode={emptyMode ? 'empty' : 'transfer'}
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

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={5000}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
