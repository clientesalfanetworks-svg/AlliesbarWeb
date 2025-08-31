import React, { useEffect, useState } from "react";
import { FaTimes, FaWineBottle, FaGlobe, FaCalendarAlt, FaBarcode, FaTags } from "react-icons/fa";

interface BottleDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  bottle: any | null;
}

const BottleDetailModal: React.FC<BottleDetailModalProps> = ({
  isOpen,
  onClose,
  bottle,
}) => {
  const [activeTab, setActiveTab] = useState<"info" | "details" | "pricing">("info");

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!isOpen || !bottle) return null;

  const productionDate = bottle.productionDate
    ? (() => {
        try {
          return new Date(bottle.productionDate).toLocaleDateString();
        } catch {
          return String(bottle.productionDate);
        }
      })()
    : "N/A";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-modalFadeIn">
        {/* Header */}
        <div className="relative h-32 bg-gradient-to-r from-accent to-accent-dark overflow-hidden flex-shrink-0 rounded-t-2xl">
          {bottle.photo && (
            <img src={bottle.photo} alt={bottle.name} className="w-full h-full object-cover opacity-20" />
          )}
          <div className="absolute inset-0 backdrop-blur-sm bg-black/10 flex flex-col justify-end p-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="inline-block px-3 py-1 bg-white/90 text-accent text-sm font-semibold rounded-full mb-1">
                  {bottle.category}
                </span>
                <h2 className="text-xl font-bold text-navy-700">{bottle.name}</h2>
                <p className="text-navy-700 text-sm">{bottle.brand}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-full">
                <button
                  onClick={onClose}
                  className="p-2 text-white hover:text-gray-200 transition-colors"
                  aria-label="Close"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b flex-shrink-0">
          <button
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${
              activeTab === "info"
                ? "text-accent border-b-2 border-accent"
                : "text-gray-500 hover:text-accent"
            }`}
            onClick={() => setActiveTab("info")}
          >
            Bottle
          </button>
          <button
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${
              activeTab === "details"
                ? "text-accent border-b-2 border-accent"
                : "text-gray-500 hover:text-accent"
            }`}
            onClick={() => setActiveTab("details")}
          >
            Details
          </button>
          <button
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${
              activeTab === "pricing"
                ? "text-accent border-b-2 border-accent"
                : "text-gray-500 hover:text-accent"
            }`}
            onClick={() => setActiveTab("pricing")}
          >
            Pricing
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-grow p-4">
          {/* Info Tab */}
          {activeTab === "info" && (
            <div className="space-y-4 pb-4">
              <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Type</p>
                    <p className="font-medium">{bottle.type || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Category</p>
                    <p className="font-medium">{bottle.category || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Brand</p>
                    <p className="font-medium">{bottle.brand || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Color</p>
                    <p className="font-medium">{bottle.color || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Content</p>
                    <p className="font-medium">{bottle.milliliters ? `${bottle.milliliters} ml` : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Height</p>
                    <p className="font-medium">{bottle.height ? `${bottle.height} cm` : "N/A"}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Details Tab */}
          {activeTab === "details" && (
            <div className="space-y-4 pb-4">
              <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <h3 className="text-base font-semibold text-gray-800 mb-3 flex items-center">
                  <FaWineBottle className="mr-2 text-accent" /> Characteristics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Container</p>
                    <p className="font-medium">{bottle.container || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Barcode</p>
                    <p className="font-medium text-xs truncate">
                      <FaBarcode className="inline mr-1" />
                      {bottle.barcode || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <h3 className="text-base font-semibold text-gray-800 mb-3 flex items-center">
                  <FaGlobe className="mr-2 text-accent" /> Origin and Manufacturing
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Country of origin</p>
                    <p className="font-medium">{bottle.countryOfOrigin || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Manufactured in</p>
                    <p className="font-medium">{bottle.manufacture || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Production date</p>
                    <p className="font-medium flex items-center">
                      <FaCalendarAlt className="mr-2 text-gray-400 text-xs" />
                      {productionDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pricing Tab */}
          {activeTab === "pricing" && (
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center">
                <FaTags className="mr-2 text-accent" /> Pricing Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium text-gray-500 uppercase mb-1">Cost Price</p>
                  <p className="text-2xl font-bold text-gray-700">
                    ${bottle.cost ? Number(bottle.cost).toFixed(2) : "N/A"}
                  </p>
                </div>
                <div className="bg-accent/10 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium text-accent uppercase mb-1">Retail Price</p>
                  <p className="text-2xl font-bold text-accent">
                    ${bottle.retailPrice ? Number(bottle.retailPrice).toFixed(2) : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-3 border-t flex justify-between items-center flex-shrink-0 rounded-b-2xl">
          <p className="text-xs text-gray-500">
            ID: <span className="font-mono">{bottle?.id ?? "Not available"}</span>
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-accent text-white text-sm rounded-lg hover:bg-accent-dark transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BottleDetailModal;