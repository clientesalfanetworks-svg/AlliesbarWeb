import React from "react";
import { MdQrCodeScanner, MdCamera } from "react-icons/md";
import { RiBarcodeLine } from "react-icons/ri";

interface ScannerSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onSelectQR: () => void;
  onSelectUPC: () => void;
}

const ScannerSelectionModal: React.FC<ScannerSelectionModalProps> = ({
  open,
  onClose,
  onSelectQR,
  onSelectUPC,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white rounded-lg shadow-lg flex flex-col max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg w-full flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl text-white">
              <MdCamera />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Select Scanner Type
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl font-bold focus:outline-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center mb-2">
              <div className="w-1.5 h-6 bg-navy-700 rounded-sm mr-3"></div>
              <div className="text-lg font-bold text-navy-700">
                Choose scanning method
              </div>
            </div>
            <p className="text-gray-500 text-sm ml-6">
              Select how you want to scan the bottle
            </p>
          </div>

          {/* Scanner Options */}
          <div className="space-y-3">
            {/* QR Code Option */}
            <button
              onClick={() => {
                onSelectQR();
                onClose();
              }}
              className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-navy-700 hover:bg-navy-50 transition-all group"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-navy-100 rounded-lg flex items-center justify-center group-hover:bg-navy-700 transition-colors">
                <MdQrCodeScanner className="text-2xl text-navy-700 group-hover:text-white transition-colors" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-navy-700 text-base">
                  QR Code Scanner
                </h3>
                <p className="text-sm text-gray-500">
                  Scan bottle QR code label
                </p>
              </div>
            </button>

            {/* UPC Barcode Option */}
            <button
              onClick={() => {
                onSelectUPC();
                onClose();
              }}
              className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-navy-700 hover:bg-navy-50 transition-all group"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-navy-100 rounded-lg flex items-center justify-center group-hover:bg-navy-700 transition-colors">
                <RiBarcodeLine className="text-2xl text-navy-700 group-hover:text-white transition-colors" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-navy-700 text-base">
                  UPC/Barcode Scanner
                </h3>
                <p className="text-sm text-gray-500">
                  Scan bottle barcode (UPC/EAN)
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="w-full flex justify-end px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 font-medium text-sm sm:text-base"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScannerSelectionModal;
