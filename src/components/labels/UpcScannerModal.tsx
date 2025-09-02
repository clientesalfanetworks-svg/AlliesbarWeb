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
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    
    // Configura los hints para buscar solo códigos UPC
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.UPC_A, 
      BarcodeFormat.UPC_E,
      BarcodeFormat.EAN_13 // También captura códigos UPC
    ]);
    
    const codeReader = new BrowserMultiFormatReader(hints);
    
    codeReader.decodeFromVideoDevice(
      undefined,
      videoRef.current!,
      (result, err, controls) => {
        controlsRef.current = controls;
        if (result) {
          onResult(result.getText());
          controls.stop();
        }
        if (err && !(err instanceof DOMException)) {
          setError("Barcode scan error");
        }
      }
    );
    return () => {
      controlsRef.current?.stop();
    };
  }, [open, onResult]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
      <div className="bg-white rounded-lg shadow-lg flex flex-col items-center max-w-sm w-full relative">
        <div className="bg-navy-700 rounded-t-lg w-full flex items-center justify-between px-6 pt-6 pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-2xl text-white">
              <MdPhotoCamera />
            </span>
            <h2 className="text-xl font-bold text-white">Scan UPC Barcode</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl font-bold focus:outline-none"
          >
            ×
          </button>
        </div>
        <div className="w-full flex flex-col items-start px-6 mt-6 mb-4">
          <div className="flex items-center">
            <div className="w-1.5 h-7 bg-navy-700 rounded-sm mr-3"></div>
            <div>
              <div className="text-xl font-bold text-navy-700 leading-tight">
                Scan a UPC Barcode
              </div>
              <div className="text-gray-500 text-base mt-0.5">
                Point your camera at a bottle barcode to scan and register it
              </div>
            </div>
          </div>
        </div>
        <div className="relative w-full">
          <video
            ref={videoRef}
            className="w-full h-64 bg-black rounded mb-4 object-cover"
            autoPlay
            muted
          />
        </div>
        {error && (
          <div className="text-red-500 mb-2 px-6 w-full text-center">
            {error}
          </div>
        )}
        <div className="w-full flex justify-end px-6 pb-4 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-navy-700 text-white rounded hover:bg-navy-800 font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpcScanner;