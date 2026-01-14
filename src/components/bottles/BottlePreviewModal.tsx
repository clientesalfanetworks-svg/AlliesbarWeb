import { FaWineBottle, FaTimes } from "react-icons/fa";
import ImageView from "@/components/ui/ImageView";

interface BottlePreviewModalProps {
  open: boolean;
  onClose: () => void;
  bottlePhotoUrl: string;
  bottleName?: string;
}

export function BottlePreviewModal({
  open,
  onClose,
  bottlePhotoUrl,
  bottleName,
}: BottlePreviewModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-auto relative animate-fadeIn max-h-[90vh] overflow-y-auto">
        {/* Header con botón de cerrar */}
        <div className="sticky top-0 z-10 bg-white rounded-t-xl border-b border-gray-200">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 transition-colors z-10 bg-white rounded-full p-2 shadow-md hover:shadow-lg"
            aria-label="Close preview"
          >
            <FaTimes size={20} />
          </button>
          
          <div className="pt-6 pb-4 px-6">
            <div className="bg-navy-700 text-white px-5 py-2.5 rounded-full inline-flex items-center shadow-lg">
              <FaWineBottle className="mr-2 text-amber-400" />
              <span className="font-semibold text-lg">Bottle Preview</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Bottle Name */}
          {bottleName && (
            <div className="text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                {bottleName}
              </h3>
              <div className="h-1 w-24 bg-amber-400 mx-auto rounded-full"></div>
            </div>
          )}
          
          {/* Image Container - Responsive */}
          <div className="w-full bg-gradient-to-b from-gray-50 to-white rounded-xl p-4 md:p-8 shadow-inner">
            <div className="flex justify-center items-center min-h-[200px] md:min-h-[400px]">
              <ImageView
                src={bottlePhotoUrl}
                alt={bottleName || "Bottle preview"}
                className="max-h-[300px] md:max-h-[500px] lg:max-h-[600px] w-full object-contain rounded-lg"
                isBottle={true}
              />
            </div>
          </div>
        </div>

        {/* Footer - Sticky en mobile */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 md:p-6 rounded-b-xl">
          <button
            onClick={onClose}
            className="w-full bg-navy-700 hover:bg-navy-800 text-white font-medium py-3 px-6 rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-navy-500 focus:ring-offset-2"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}

export default BottlePreviewModal;
