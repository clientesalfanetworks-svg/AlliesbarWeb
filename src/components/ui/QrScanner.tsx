import  { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { FaTimes, FaCamera, FaQrcode } from 'react-icons/fa';

interface QRScannerProps {
  onScan: (result: string) => void;
  onClose: () => void;
  isOpen: boolean;
  title?: string;
}

export default function QRScanner({ onScan, onClose, isOpen, title = "Escanear QR" }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    if (isOpen) {
      startScanning();
    } else {
      stopScanning();
    }

    return () => {
      stopScanning();
    };
  }, [isOpen]);

  const startScanning = async () => {
    try {
      setError(null);
      setIsScanning(true);

      // Solicitar permisos de cámara
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Usar cámara trasera por defecto
      });
      setHasPermission(true);
      
      // Configurar el lector QR
      const codeReader = new BrowserMultiFormatReader();
      readerRef.current = codeReader;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Iniciar el escaneo
        codeReader.decodeFromVideoDevice(null, videoRef.current, (result, error) => {
          if (result) {
            onScan(result.getText());
            stopScanning();
          }
          if (error && error.name !== 'NotFoundException') {
            console.error('Error scanning:', error);
          }
        });
      }
    } catch (err) {
      console.error('Error starting camera:', err);
      setError('No se pudo acceder a la cámara. Verifica los permisos.');
      setHasPermission(false);
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (readerRef.current) {
      readerRef.current.reset();
      readerRef.current = null;
    }
    
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    
    setIsScanning(false);
  };

  const handleManualInput = () => {
    const qrCode = prompt('Ingresa el código QR manualmente:');
    if (qrCode) {
      onScan(qrCode);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-primary-gradient text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FaQrcode className="text-xl" />
              <h2 className="text-lg font-semibold">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        {/* Scanner Content */}
        <div className="p-4">
          {hasPermission === false ? (
            <div className="text-center py-8">
              <FaCamera className="text-4xl text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No se pudo acceder a la cámara</p>
              <p className="text-sm text-gray-500 mb-4">
                Verifica que hayas concedido permisos de cámara al navegador
              </p>
              <button
                onClick={handleManualInput}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Ingresar código manualmente
              </button>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={startScanning}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors mr-2"
              >
                Reintentar
              </button>
              <button
                onClick={handleManualInput}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Ingresar manualmente
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Video Preview */}
              <div className="relative">
                <video
                  ref={videoRef}
                  className="w-full h-64 object-cover rounded-lg bg-gray-100"
                  playsInline
                  autoPlay
                  muted
                />
                
                {/* Scanning Overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 border-2 border-white rounded-lg">
                    <div className="w-full h-full border-2 border-blue-500 rounded-lg animate-pulse"></div>
                  </div>
                </div>

                {/* Scanning indicator */}
                {isScanning && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                    Escaneando...
                  </div>
                )}
              </div>

              {/* Instructions */}
              <div className="text-center">
                <p className="text-gray-600 text-sm mb-2">
                  Apunta la cámara hacia el código QR de la botella
                </p>
                <p className="text-gray-500 text-xs">
                  El escaneo se realizará automáticamente
                </p>
              </div>

              {/* Manual Input Option */}
              <div className="text-center">
                <button
                  onClick={handleManualInput}
                  className="text-blue-500 hover:text-blue-600 text-sm underline"
                >
                  ¿Problemas con el escaneo? Ingresa el código manualmente
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}