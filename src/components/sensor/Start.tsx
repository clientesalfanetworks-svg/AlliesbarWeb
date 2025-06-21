import { useRef } from "react";
import { FaCamera, FaImage } from "react-icons/fa";
import { IoQrCodeOutline } from "react-icons/io5";
import { IoScan } from "react-icons/io5";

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
 <div className="w-full max-w-md p-8 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-sm">
      {/* App header with floating animation */}
      <div className="mb-10 text-center">
        <div className="flex justify-center items-center gap-1 mb-4 animate-pulse">
          <div className="relative">
            <IoQrCodeOutline className="text-accent animate-bounce" size={28} />
            <div className="absolute -inset-1 bg-accent/20 rounded-full blur-sm animate-ping"></div>
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            Scan QR Code
          </h2>
        </div>
        <p className="text-slate-400 text-sm">
          Position the QR code within the scanner area
        </p>
      </div>

      {/* Interactive scanning area */}
      <div className="relative mb-8">
        {/* Main scanner frame */}
        <div className="border-dashed border-2 border-accent rounded-2xl p-8 flex justify-center items-center aspect-square h-60 mx-auto bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm relative overflow-hidden">
          
          {/* Animated corner decorations */}
          <div className="absolute top-3 left-3 w-6 h-6 border-l-3 border-t-3 border-accent rounded-tl-lg animate-pulse"></div>
          <div className="absolute top-3 right-3 w-6 h-6 border-r-3 border-t-3 border-accent rounded-tr-lg animate-pulse"></div>
          <div className="absolute bottom-3 left-3 w-6 h-6 border-l-3 border-b-3 border-accent rounded-bl-lg animate-pulse"></div>
          <div className="absolute bottom-3 right-3 w-6 h-6 border-r-3 border-b-3 border-accent rounded-br-lg animate-pulse"></div>
          
          {/* Scanning line animation */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent animate-pulse"></div>
          <div className="absolute top-4 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-accent/50 to-transparent animate-bounce" style={{animationDelay: '0.5s'}}></div>
          
          {/* Central icon with glow effect */}
          <div className="relative z-10">
            <div className="absolute inset-0 bg-accent/20 rounded-full blur-xl animate-pulse"></div>
            <IoScan className="text-accent animate-pulse relative z-10" size={90} />
          </div>
          
          {/* Subtle grid overlay */}
          <div className="absolute inset-0 opacity-10">
            <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
              {Array.from({length: 64}).map((_, i) => (
                <div key={i} className="border border-accent/20"></div>
              ))}
            </div>
          </div>
        </div>
        
      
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

      {/* Enhanced action button */}
      <div className="space-y-4">
        <button
          onClick={onStartCamera}
          className="w-full py-4 px-6 cursor-pointer bg-accent-gradient hover:from-yellow-400 hover:to-accent
                   rounded-xl flex items-center justify-center gap-3 text-dark font-semibold text-lg
                   transition-all duration-300 shadow-lg hover:shadow-accent/25 hover:scale-105 
                   transform active:scale-95 relative overflow-hidden group"
        >
          {/* Button glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent 
                         -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          
          <div className="relative z-10 flex items-center gap-3">
           
            <span>Start Scanning</span>
          </div>
        </button>

        {/* Additional info */}
        <div className="text-center">
          <p className="text-slate-400 text-sm flex items-center justify-center gap-2">
           
          </p>
        </div>

        {/* <button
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
        </button> */}
      </div>

      {/* Enhanced error message */}
      {cameraError && (
        <div className="mt-6 p-4 bg-gradient-to-r from-red-950 to-red-900 border-l-4 border-red-500 rounded-xl shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <p className="text-red-300 text-sm font-medium">{cameraError}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartScreen;