import React from "react";
import { FaSearch, FaBox, FaQrcode } from "react-icons/fa";
import type { Inventory } from "@/core/models/inventory";
import Loader from "@/components/ui/Loader";

interface InventoryStepProps {
  inventories: Inventory[];
  loading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedBottles: number[];
  onToggleBottle: (inventoryId: number) => void;
  onOpenQrScanner: () => void;
  isEditMode: boolean;
}

export const InventoryStep: React.FC<InventoryStepProps> = ({
  inventories,
  loading,
  searchTerm,
  onSearchChange,
  selectedBottles,
  onToggleBottle,
  onOpenQrScanner,
  isEditMode,
}) => {
  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h4 className="text-3xl font-bold text-gray-900">
            {isEditMode ? "Manage Bottles" : "Select Bottles"}
          </h4>
          <p className="text-gray-600 mt-1">
            {isEditMode ? "Add or remove bottles from this sale" : "Choose the bottles for this sale"}
          </p>
        </div>
        <button
          onClick={onOpenQrScanner}
          className="flex items-center gap-2 px-6 py-3 bg-navy-700 text-white rounded-xl hover:bg-navy-800 shadow-lg hover:shadow-xl transition-all"
        >
          <FaQrcode className="text-xl" />
          <span className="font-semibold">Scan QR</span>
        </button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
          <input
            type="text"
            placeholder="Search bottles..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2">
        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader />
          </div>
        ) : inventories.length === 0 ? (
          <div className="col-span-full text-center py-16 text-gray-500">
            <FaBox className="text-6xl mx-auto mb-4 text-gray-300" />
            <p className="text-xl">No bottles found</p>
          </div>
        ) : (
          inventories.map((inventory) => (
            <div
              key={inventory.id}
              onClick={() => onToggleBottle(inventory.id)}
              className={`border-2 rounded-xl p-5 cursor-pointer transition-all transform hover:scale-102 ${
                selectedBottles.includes(inventory.id)
                  ? "border-navy-600 bg-navy-50 shadow-lg"
                  : "border-gray-200 bg-white hover:border-navy-300 hover:shadow-md"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 pt-1">
                  <div
                    className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                      selectedBottles.includes(inventory.id)
                        ? "bg-navy-600 border-navy-600"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    {selectedBottles.includes(inventory.id) && (
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                <FaBox className="text-navy-700 text-2xl flex-shrink-0 mt-1" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-lg text-gray-900 mb-1 truncate">
                    {inventory.bottle?.name}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    {inventory.bottle?.brand} • {inventory.bottle?.milliliters}ml
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-amber-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${(inventory.lastUseML / (inventory.bottle?.milliliters || 1)) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-amber-600">{inventory.lastUseML}ml</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};