import React, { useState } from 'react';
import { FaQrcode, FaTimes, FaCheckCircle, FaExclamationTriangle, GiBrokenBottle, FaGift, FaCamera } from 'react-icons/fa';
import { IoScan } from 'react-icons/io5';
import QRScanner from '@/components/ui/QrScanner';
import { useInventories } from '@/context/InventoryContext';
import { StatusInventory } from '@/core/models/inventory';
import CheckoutFlow from '@/components/checkout/CheckoutFlow';
import CheckinFlow from '@/components/checkout/CheckinFlow';
import BrokenBottleFlow from '@/components/checkout/BrokenBottleFlow';
import CourtesyFlow from '@/components/checkout/CourtesyFlow';

type FlowType = 'checkout' | 'checkin' | 'broken' | 'courtesy' | null;

interface SmartCheckoutProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function SmartCheckout({ onClose, onSuccess }: SmartCheckoutProps) {
  const { fecthInventory, checkoutInventory, checkinInventory, loading } = useInventories();
  const [showScanner, setShowScanner] = useState(false);
  const [currentFlow, setCurrentFlow] = useState<FlowType>(null);
  const [scannedInventory, setScannedInventory] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const handleQRScan = async (inventoryId: string) => {
    setShowScanner(false);
    setError(null);

    try {
      const inventory = await fecthInventory(parseInt(inventoryId));
      setScannedInventory(inventory);
      
      // Determinar flujo automáticamente basado en el estado
      if (inventory.status === StatusInventory.NEW || inventory.status === StatusInventory.CHECK_IN) {
        setCurrentFlow('checkout');
      } else if (inventory.status === StatusInventory.CHECK_OUT) {
        setCurrentFlow('checkin');
      } else if (inventory.status === StatusInventory.BROKEN) {
        setError('Esta botella ya está marcada como rota');
        return;
      } else if (inventory.status === StatusInventory.FINISHED) {
        setError('Esta botella ya está marcada como terminada');
        return;
      }
      
      setStep(2);
    } catch (err) {
      setError('No se pudo encontrar la botella en el inventario');
    }
  };

  const handleManualFlow = (flowType: FlowType) => {
    setCurrentFlow(flowType);
    setStep(2);
  };

  const resetFlow = () => {
    setCurrentFlow(null);
    setScannedInventory(null);
    setError(null);
    setStep(1);
  };

  const handleSuccess = () => {
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-navy-700 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <IoScan className="text-xl" />
              <div>
                <h2 className="text-xl font-bold">Gestión de Inventario</h2>
                <p className="text-white/80 text-sm">
                  {step === 1 ? "Selecciona una acción" : "Paso " + step + " de 3"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Step 1: Initial Options */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">¿Qué necesitas hacer?</h3>
                <p className="text-gray-600 text-sm">Escanea el QR o selecciona una acción manual</p>
              </div>

              {/* Quick QR Scan */}
              <button
                onClick={() => setShowScanner(true)}
                className="w-full py-4 bg-accent text-white rounded-xl hover:bg-accent-dark transition-colors flex items-center justify-center space-x-3 shadow-lg"
              >
                <FaQrcode className="text-2xl" />
                <div className="text-left">
                  <div className="font-semibold">Escanear QR</div>
                  <div className="text-xs opacity-90">Detección automática de acción</div>
                </div>
              </button>

              <div className="text-center">
                <span className="text-gray-400 text-sm">o selecciona manualmente</span>
              </div>

              {/* Manual Actions Grid */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleManualFlow('broken')}
                  className="p-4 border-2 border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                >
                  <GiBrokenBottle className="text-red-500 text-xl mx-auto mb-2" />
                  <div className="text-sm font-medium text-red-700">Botella Rota</div>
                  <div className="text-xs text-red-600">Reportar daño</div>
                </button>

                <button
                  onClick={() => handleManualFlow('courtesy')}
                  className="p-4 border-2 border-purple-200 rounded-xl hover:bg-purple-50 transition-colors"
                >
                  <FaGift className="text-purple-500 text-xl mx-auto mb-2" />
                  <div className="text-sm font-medium text-purple-700">Cortesía</div>
                  <div className="text-xs text-purple-600">Botella gratis</div>
                </button>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <FaExclamationTriangle className="text-red-500" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {/* Step 2+: Flow Components */}
          {currentFlow === 'checkout' && scannedInventory && (
            <CheckoutFlow
              inventory={scannedInventory}
              onSuccess={handleSuccess}
              onBack={resetFlow}
              step={step}
              setStep={setStep}
            />
          )}

          {currentFlow === 'checkin' && scannedInventory && (
            <CheckinFlow
              inventory={scannedInventory}
              onSuccess={handleSuccess}
              onBack={resetFlow}
              step={step}
              setStep={setStep}
            />
          )}

          {currentFlow === 'broken' && (
            <BrokenBottleFlow
              inventory={scannedInventory}
              onSuccess={handleSuccess}
              onBack={resetFlow}
              step={step}
              setStep={setStep}
            />
          )}

          {currentFlow === 'courtesy' && (
            <CourtesyFlow
              inventory={scannedInventory}
              onSuccess={handleSuccess}
              onBack={resetFlow}
              step={step}
              setStep={setStep}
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