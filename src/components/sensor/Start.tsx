import { useRef } from "react";
import { FaCamera, FaImage } from "react-icons/fa";

interface StartScreenProps {
  onStartCamera: () => void;
  onFileSelect: (file: File) => void;
  cameraError: string | null;
  bottleCapacity: number;
  setBottleCapacity: (capacity: number) => void;
}

const StartScreen = ({
  onStartCamera,
  onFileSelect,
  cameraError,
  bottleCapacity,
  setBottleCapacity
}: StartScreenProps) => {
  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  // Handle capacity change
  const handleCapacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Si está vacío, permitirlo temporalmente
    if (inputValue === "") {
      setBottleCapacity(0); // Usamos 0 temporalmente para indicar "vacío"
    } else {
      // Convertir y validar
      const value = parseInt(inputValue);
      if (!isNaN(value) && value > 0) {
        setBottleCapacity(value);
      }
    }
  };
  return (
    <div className="w-full max-w-md p-6 bg-slate-900 rounded-xl shadow-xl border border-slate-800">
      {/* App header */}
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Bottle Detector
        </h2>
        <div className="h-1 w-16 bg-blue-500 mx-auto rounded-full"></div>
      </div>

      {/* Bottle Capacity Input */}
      <div className="mb-6">
        <label htmlFor="bottle-capacity" className="block text-sm font-medium mb-2 text-slate-300">
          Bottle Capacity (ml)
        </label>
        <div className="relative">
          <input
            type="number"
            id="bottle-capacity"
            min="1"
            step="1"
            value={bottleCapacity === 0 ? "" : bottleCapacity}
            onChange={handleCapacityChange}
            className="w-full px-4 py-3 bg-slate-800 rounded-md text-white border border-slate-700
                    focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
            placeholder="Enter bottle size..."
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
            ml
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          Full capacity when bottle is 100% filled
        </p>
      </div>

      {/* Action buttons */}
      <div className="space-y-3">
        <button
          onClick={onStartCamera}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 
                   rounded-md flex items-center justify-center gap-3 text-white font-medium
                   transition-all duration-200 shadow-md"
        >
          <div className="bg-blue-500 p-2 rounded-md">
            <FaCamera />
          </div>
          <span>Use Camera</span>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-md border border-slate-700
                   flex items-center justify-center gap-3 text-white font-medium
                   transition-all duration-200"
        >
          <div className="bg-slate-700 p-2 rounded-md">
            <FaImage />
          </div>
          <span>Select Image</span>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </button>
      </div>

      {/* Error message */}
      {cameraError && (
        <div className="mt-5 p-3 bg-red-950 border-l-4 border-red-500 rounded-md">
          <p className="text-red-400 text-sm">{cameraError}</p>
        </div>
      )}
    </div>
  );
};

export default StartScreen;