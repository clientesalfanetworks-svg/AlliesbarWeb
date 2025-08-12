import React, { useRef, useState } from 'react';
import { BrowserQRCodeReader } from '@zxing/browser';
import { MdPhotoCamera } from "react-icons/md";

interface PhotoQrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onResult: (bottleId: string) => void;
}

const PhotoQrScannerModal: React.FC<PhotoQrScannerModalProps> = ({ open, onClose, onResult }) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleImageLoad = async () => {
    setError(null);
    setLoading(true);
    setTimeout(async () => {
      try {
        const codeReader = new BrowserQRCodeReader();
        if (imgRef.current) {
          const result = await codeReader.decodeFromImageElement(imgRef.current);
          const match = result.getText().match(/^allies-bar:\/\/bottles\/(\d+)$/);
          if (match) {
            onResult(match[1]);
          } else {
            setError('QR code not found or invalid format');
          }
        }
      } catch (err) {
        console.error('Error al leer QR:', err);
        setError('Could not read QR code from image');
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setLoading(false);
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
  };

  const handleOpenFile = () => {
    fileInputRef.current?.click();
  };

  // Limpia el estado cuando el modal se abre o se cierra
  React.useEffect(() => {
    if (!open) {
      setPreview(null);
      setError(null);
      setLoading(false);
    }
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
      <div className="bg-white rounded-lg shadow-lg p-0 flex flex-col items-center max-w-sm w-full relative">
        {/* Header profesional igual a los formularios */}
        <div className="w-full flex items-center justify-between px-6 pt-6 pb-2 border-b border-gray-200 bg-navy-700 rounded-t-lg">
          <div className="flex items-center gap-2">
            <span className="text-2xl text-white"><MdPhotoCamera /></span>
            <h2 className="text-xl font-bold text-white">Upload QR Code Photo</h2>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200 text-2xl font-bold focus:outline-none">×</button>
        </div>
        {/* Mensaje de instrucciones profesional */}
        <div className="w-full flex flex-col items-center px-6 mt-4 mb-4">
          <div className="bg-blue-50 border border-blue-300 text-blue-900 rounded px-4 py-3 text-sm text-left w-full">
            <span className="font-semibold text-blue-800">Please upload a clear, high-quality photo of the QR code</span>
            <ul className="list-disc list-inside mt-2">
              <li>The photo should show only the QR code, without cropping or extra elements.</li>
              <li>Avoid reflections, shadows, or distortions in the image.</li>
              <li>The QR code should be in focus and occupy most of the photo.</li>
            </ul>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          onClick={handleOpenFile}
          className="mb-4 px-4 py-2 bg-navy-700 text-white rounded hover:bg-navy-800 font-medium shadow"
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Select Photo'}
        </button>
        {preview && (
          <>
            <div className="w-full flex justify-center items-center px-4 mb-2">
              <div className="text-gray-700 text-sm bg-gray-100 border border-gray-300 rounded px-3 py-2 w-full text-center">
                Imagen cargada correctamente. Procesando QR...
              </div>
            </div>
            {/* Imagen oculta solo para decodificación, nunca visible para el usuario */}
            <img
              ref={imgRef}
              src={preview}
              alt="Preview"
              style={{ display: 'none' }}
              onLoad={handleImageLoad}
            />
          </>
        )}
        {error && <div className="text-red-500 mb-2 px-6 w-full text-center">{error}</div>}
        <div className="w-full flex justify-end px-6 pb-4 pt-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 font-medium">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default PhotoQrScannerModal;
