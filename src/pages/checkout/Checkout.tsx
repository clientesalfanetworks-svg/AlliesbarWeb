import QRScanner from '@/components/ui/QrScanner';
import React, { useState } from 'react';
import { FaQrcode, FaTimes, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

interface QuickCheckoutProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function QuickCheckout({ onClose, onSuccess }: QuickCheckoutProps) {
//   const { inventory, checkoutBottle, loading } = useInventory();
  const [showScanner, setShowScanner] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [foundBottle, setFoundBottle] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleQRScan = (qrCode: string) => {
    setScannedCode(qrCode);
    setShowScanner(false);
    setError(null);

    // Buscar la botella en el inventario por QR Code
    // const bottle = inventory.find(item => 
    //   item.QRCode === qrCode && 
    //   (item.status === InventoryStatus.NEW || item.status === InventoryStatus.CHECK_IN)
    // );

    // if (bottle) {
    //   setFoundBottle(bottle);
    // } else {
    //   setError('No se encontró una botella disponible con este código QR');
    //   setFoundBottle(null);
    // }
  };

  const handleCheckout = async () => {
    if (!foundBottle) return;

    try {
    //   await checkoutBottle(foundBottle.id);
      onSuccess();
    } catch (error) {
      setError('Error al retirar la botella');
      console.error('Error:', error);
    }
  };

  const handleManualSearch = () => {
    const qrCode = prompt('Ingresa el código QR:');
    if (qrCode) {
      handleQRScan(qrCode);
    }
  };

  const getLevelPercentage = (bottle: any) => {
    if (bottle.bottle.milliliters && bottle.remainingML) {
      return Math.round((bottle.remainingML / bottle.bottle.milliliters) * 100);
    }
    return 0;
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-primary-gradient text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FaQrcode className="text-xl" />
              <div>
                <h2 className="text-xl font-bold">Retiro Rápido</h2>
                <p className="text-white/80 text-sm">Escanea el QR de la botella</p>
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
          {/* Scanner Button */}
          {!scannedCode && (
            <div className="space-y-4">
              <button
                onClick={() => setShowScanner(true)}
                className="w-full py-4 bg-accent text-white rounded-xl hover:bg-accent-dark transition-colors flex items-center justify-center space-x-2"
              >
                <FaQrcode className="text-2xl" />
                <span className="text-lg font-semibold">Escanear QR</span>
              </button>

              <div className="text-center">
                <span className="text-gray-500 text-sm">o</span>
              </div>

              <button
                onClick={handleManualSearch}
                className="w-full py-2 text-accent border border-accent rounded-lg hover:bg-blue-50 transition-colors"
              >
                Ingresar código manualmente
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <FaExclamationTriangle className="text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {/* Found Bottle */}
          {foundBottle && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-green-700 font-semibold">Botella encontrada</span>
                </div>
              </div>

              {/* Bottle Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  {foundBottle.bottle.photo ? (
                    <img
                      src={foundBottle.bottle.photo}
                      alt={foundBottle.bottle.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      <FaQrcode className="text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{foundBottle.bottle.name}</h3>
                    <p className="text-gray-600 text-sm">{foundBottle.bottle.brand}</p>
                    <p className="text-gray-600 text-sm">
                      {foundBottle.bottle.type} • {foundBottle.bottle.category}
                    </p>
                  </div>
                </div>

                {/* Level Indicator */}
                <div className="mt-3">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Nivel actual</span>
                    <span>{foundBottle.remainingML}ml / {foundBottle.bottle.milliliters}ml</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${getLevelPercentage(foundBottle)}%` }}
                    />
                  </div>
                </div>

                {/* Additional Info */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Código QR:</span>
                    <p className="font-mono text-xs">{foundBottle.QRCode}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Precio:</span>
                    <p className="font-semibold">${foundBottle.sale_price}</p>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              {/* <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors font-semibold"
              >
                {loading ? 'Retirando...' : 'Confirmar Retiro'}
              </button> */}

              {/* Reset Button */}
              <button
                onClick={() => {
                  setScannedCode(null);
                  setFoundBottle(null);
                  setError(null);
                }}
                className="w-full py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Escanear otra botella
              </button>
            </div>
          )}
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScanner
        isOpen={showScanner}
        onScan={handleQRScan}
        onClose={() => setShowScanner(false)}
        title="Escanear QR de la botella"
      />
    </div>
  );
}