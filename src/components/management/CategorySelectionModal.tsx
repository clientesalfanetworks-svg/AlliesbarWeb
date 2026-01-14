import React from "react";
import { FaWineBottle, FaBeer, FaTimes } from "react-icons/fa";

interface CategorySelectionModalProps {
  open: boolean;
  onClose: () => void;
  onSelectWine?: () => void;
  onSelectBeer?: () => void;
  onSelectCategory?: (category: "WINE" | "BEER") => void;
}

const CategorySelectionModal: React.FC<CategorySelectionModalProps> = ({
  open,
  onClose,
  onSelectWine,
  onSelectBeer,
  onSelectCategory,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between rounded-t-[8px] p-4 bg-navy-700">
          <h2 className="text-xl font-semibold text-white">
            Select Bottle Category
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-6 text-center">
            Please select the category of bottles you want to scan:
          </p>

          <div className="grid grid-cols-2 gap-4">
            {/* Wine Button */}
            <button
              onClick={() => {
                if (onSelectCategory) {
                  onSelectCategory("WINE");
                } else if (onSelectWine) {
                  onSelectWine();
                }
              }}
              className="flex flex-col items-center justify-center p-6 border-2 border-purple-300 rounded-lg hover:bg-purple-50 hover:border-purple-500 transition-all group"
            >
              <FaWineBottle className="text-5xl text-purple-600 mb-3 group-hover:scale-110 transition-transform" />
              <span className="text-lg font-semibold text-gray-800">Wine</span>
              <span className="text-sm text-gray-500 mt-1">
                Wine bottles
              </span>
            </button>

            {/* Beer Button */}
            <button
              onClick={() => {
                if (onSelectCategory) {
                  onSelectCategory("BEER");
                } else if (onSelectBeer) {
                  onSelectBeer();
                }
              }}
              className="flex flex-col items-center justify-center p-6 border-2 border-amber-300 rounded-lg hover:bg-amber-50 hover:border-amber-500 transition-all group"
            >
              <FaBeer className="text-5xl text-amber-600 mb-3 group-hover:scale-110 transition-transform" />
              <span className="text-lg font-semibold text-gray-800">Beer</span>
              <span className="text-sm text-gray-500 mt-1">
                Beer bottles/cans
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategorySelectionModal;
