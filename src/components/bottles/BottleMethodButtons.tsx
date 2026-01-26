import { FaQrcode, FaKeyboard } from "react-icons/fa";
import { IoBarcode } from "react-icons/io5";

interface Props {
  mode: string | null;
  handleQRClick: () => void;
  handlePhotoClick: () => void;
  handleManualClick: () => void;
  canProceedToBottleSelection: boolean;
  showQrButton?: boolean; // Nueva prop
}

export default function BottleMethodButtons({
  mode,
  handleQRClick,
  handlePhotoClick,
  handleManualClick,
  canProceedToBottleSelection,
  showQrButton = true, // Por defecto mostrar el botón
}: Props) {
  const disabledCls = !canProceedToBottleSelection ? "opacity-50 pointer-events-none" : "";
  return (
    <div className={disabledCls + " space-y-4"}>
      <div className="border-t pt-4">
        <h5 className="font-medium text-gray-700 mb-3">Select Bottle Method</h5>
      </div>

      {showQrButton && (
        <button
          className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all w-full ${mode === "qr" ? " ring-2 ring-amber-400" : ""}`}
          onClick={handleQRClick}
          disabled={!canProceedToBottleSelection}
        >
          <FaQrcode className="text-xl" />
          <div className="text-left">
            <div className="font-semibold">Scan QR</div>
            <div className="text-xs text-white/80">Automatic camera scan</div>
          </div>
        </button>
      )}

      <button
        className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all w-full ${mode === "photo" ? " ring-2 ring-amber-400" : ""}`}
        onClick={handlePhotoClick}
        disabled={!canProceedToBottleSelection}
      >
        <IoBarcode className="text-xl" />
        <div className="text-left">
          <div className="font-semibold">Capture by Barcode</div>
          <div className="text-xs text-white/80">Take a photo of the barcode</div>
        </div>
      </button>

      <button
        className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all w-full ${mode === "manual" ? " ring-2 ring-amber-400" : ""}`}
        onClick={handleManualClick}
        disabled={!canProceedToBottleSelection}
      >
        <FaKeyboard className="text-xl" />
        <div className="text-left">
          <div className="font-semibold">Manual Entry</div>
          <div className="text-xs text-white/80">Search bottle by ID, name or brand</div>
        </div>
      </button>
    </div>
  );
}