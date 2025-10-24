import React, { useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import type { IScannerControls } from "@zxing/browser";
import { MdPhotoCamera } from "react-icons/md";

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onResult: (bottleId: string) => void;
  matcher?: { [Symbol.match](string: string): RegExpMatchArray | null };
}

const QrScanner: React.FC<QrScannerModalProps> = ({
  open,
  onClose,
  onResult,
  matcher = /bottles\/(\d+)/,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const codeReaderRef = useRef<BrowserQRCodeReader | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Limpieza total de cámara y ZXing
  const stopAll = () => {
    try { controlsRef.current?.stop(); } catch {}
    try {
      const s = streamRef.current ?? (videoRef.current?.srcObject as MediaStream | null);
      if (s) s.getTracks().forEach((t) => { try { t.stop(); } catch {} });
    } catch {}
    try { if (videoRef.current) videoRef.current.srcObject = null; } catch {}
    controlsRef.current = null;
    codeReaderRef.current = null;
    streamRef.current = null;
  };

  useEffect(() => {
    if (!open) return;

    setError(null);
    codeReaderRef.current = new BrowserQRCodeReader();

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        codeReaderRef.current?.decodeFromVideoElement(
          videoRef.current!,
          (result, err, controls) => {
            controlsRef.current = controls;
            if (result) {
              const match = result.getText().match(matcher as unknown as RegExp);
              if (match) {
                stopAll();
                onResult(match[1]);
              } else {
                setError("Invalid QR code format");
              }
            }
            if (err && !(err instanceof DOMException)) {
              // Silenciar error de play interrumpido
              if ((err as any)?.name === "AbortError") return;
              const name = (err as any)?.name;
              if (name !== "NotFoundException2" && name !== "ChecksumException2" && name !== "FormatException2") {
                setError("QR scan error");
              }
            }
          }
        );
      })
      .catch(() => setError("Camera access denied or not available"));

    return () => {
      stopAll();
    };
  }, [open, matcher, onResult]);

  const handleClose = () => {
    stopAll();
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
      <div className="bg-white rounded-lg shadow-lg flex flex-col items-center max-w-sm w-full relative">
        <div className="bg-navy-700 rounded-t-lg w-full flex items-center justify-between px-6 pt-6 pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-2xl text-white">
              <MdPhotoCamera />
            </span>
            <h2 className="text-xl font-bold text-white">Scan QR Code</h2>
          </div>
          <button
            onClick={handleClose}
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
                Scan a QR Code
              </div>
              <div className="text-gray-500 text-base mt-0.5">
                Point your camera at a bottle QR code to scan and add it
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
            playsInline
          />
          {/* Overlay de recuadro para escanear */}
          <div
            className="absolute top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none"
            style={{ zIndex: 2 }}
          >
            <div
              className="border-4 border-amber-400 rounded-xl animate-pulse"
              style={{ width: "70%", height: "60%" }}
            ></div>
          </div>
        </div>
        {error && (
          <div className="text-red-500 mb-2 px-6 w-full text-center">
            {error}
          </div>
        )}
        <div className="w-full flex justify-end px-6 pb-4 pt-2">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-navy-700 text-white rounded hover:bg-navy-800 font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default QrScanner;