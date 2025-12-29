import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { MdPhotoCamera } from "react-icons/md";

interface UpcScannerModalProps {
  open: boolean;
  onClose: () => void;
  onResult: (upc: string) => void;
}

const UpcScanner: React.FC<UpcScannerModalProps> = ({
  open,
  onClose,
  onResult,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const controlsRef = useRef<any>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setScanning(true);
    
    // Configura los hints con más opciones para mejor detección
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.UPC_A, 
      BarcodeFormat.UPC_E,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39
    ]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    
    const codeReader = new BrowserMultiFormatReader(hints);
    codeReaderRef.current = codeReader;
    
    // Solicitar cámara trasera si está disponible
    navigator.mediaDevices.getUserMedia({ 
      video: { 
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      } 
    })
    .then(stream => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      codeReader.decodeFromVideoDevice(
        undefined,
        videoRef.current!,
        (result, err, controls) => {
          controlsRef.current = controls;
          
          if (result) {
            const code = result.getText();
            console.log("✅ Barcode detected:", code);
            setScanning(false);
            onResult(code);
            controls.stop();
          }
          
          // Solo errores críticos
          if (err) {
            if (err.name === 'NotAllowedError') {
              setError("Camera access denied. Please allow camera permissions.");
              setScanning(false);
            } else if (err.name === 'NotFoundError') {
              setError("No camera found on this device.");
              setScanning(false);
            }
            // Ignorar NotFoundException (no se encontró código en este frame)
          }
        }
      );
    })
    .catch(err => {
      console.error("Camera error:", err);
      if (err.name === 'NotAllowedError') {
        setError("Camera access denied. Please allow camera permissions.");
      } else if (err.name === 'NotFoundError') {
        setError("No camera found on this device.");
      } else {
        setError("Failed to access camera. Please try again.");
      }
      setScanning(false);
    });
    
    return () => {
      controlsRef.current?.stop();
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [open, onResult]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white rounded-lg shadow-lg flex flex-col max-w-lg w-full max-h-[95vh] overflow-hidden">
        {/* Header - Fixed */}
        <div className="bg-navy-700 rounded-t-lg w-full flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl text-white">
              <MdPhotoCamera />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white">Scan UPC Barcode</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl font-bold focus:outline-none"
          >
            ×
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto">
          <div className="w-full flex flex-col items-start px-4 sm:px-6 mt-4 sm:mt-6 mb-4">
            <div className="flex items-center">
              <div className="w-1.5 h-6 sm:h-7 bg-navy-700 rounded-sm mr-3"></div>
              <div>
                <div className="text-lg sm:text-xl font-bold text-navy-700 leading-tight">
                  Scan a UPC Barcode
                </div>
                <div className="text-gray-500 text-sm sm:text-base mt-0.5">
                  Point your camera at a bottle barcode to scan and register it
                </div>
              </div>
            </div>
          </div>

          <div className="relative w-full px-4 sm:px-6">
            <video
              ref={videoRef}
              className="w-full h-48 sm:h-64 md:h-80 bg-black rounded-lg object-cover"
              autoPlay
              muted
              playsInline
            />
            {/* Marco guía para enfocar el código */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-24 sm:h-32 border-2 border-red-500 rounded-lg pointer-events-none">
              <div className="absolute -top-1 -left-1 w-4 h-4 sm:w-6 sm:h-6 border-t-4 border-l-4 border-red-500"></div>
              <div className="absolute -top-1 -right-1 w-4 h-4 sm:w-6 sm:h-6 border-t-4 border-r-4 border-red-500"></div>
              <div className="absolute -bottom-1 -left-1 w-4 h-4 sm:w-6 sm:h-6 border-b-4 border-l-4 border-red-500"></div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 sm:w-6 sm:h-6 border-b-4 border-r-4 border-red-500"></div>
            </div>
            
            {scanning && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium">
                🔍 Scanning...
              </div>
            )}
          </div>

          {/* Tips mejorados */}
          <div className="w-full px-4 sm:px-6 my-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4 text-xs sm:text-sm text-blue-800">
              <strong className="block mb-2">📋 Tips for better scanning:</strong>
              <ul className="ml-4 list-disc space-y-1">
                <li>Keep the barcode centered in the red frame</li>
                <li>Hold the camera 10-15cm away from the code</li>
                <li>Ensure good lighting (avoid shadows)</li>
                <li>Keep the camera steady</li>
                <li><strong>If scanning from a screen:</strong> increase brightness and tilt slightly to reduce glare</li>
              </ul>
            </div>
          </div>

          {error && (
            <div className="text-red-500 mb-4 px-4 sm:px-6 text-center font-medium text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Footer - Fixed */}
        <div className="w-full flex justify-end px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-navy-700 text-white rounded hover:bg-navy-800 font-medium text-sm sm:text-base"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpcScanner;