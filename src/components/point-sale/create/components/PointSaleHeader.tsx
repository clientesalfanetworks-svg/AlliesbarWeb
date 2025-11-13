import React from "react";
import { FaTimes, FaEdit, FaPlus } from "react-icons/fa";

interface PointSaleHeaderProps {
  isEditMode: boolean;
  stepNumber: number;
  editDataId?: number;
  onClose: () => void;
}

export const PointSaleHeader: React.FC<PointSaleHeaderProps> = ({
  isEditMode,
  stepNumber,
  editDataId,
  onClose,
}) => {
  return (
    <div className="bg-gradient-to-r from-navy-700 to-navy-800 text-white px-4 sm:px-8 py-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-xl">
            {isEditMode ? (
              <FaEdit className="text-2xl text-amber-300" />
            ) : (
              <FaPlus className="text-2xl text-amber-300" />
            )}
          </div>
          <div>
            <h3 className="text-2xl font-bold">
              {isEditMode ? "Edit Point Sale" : "New Point Sale"}
            </h3>
            <p className="text-sm text-white/80">
              {isEditMode ? `Sale #${editDataId}` : `Step ${stepNumber} of 5`}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 hover:bg-white/20 rounded-xl transition-colors"
          aria-label="Close"
        >
          <FaTimes className="text-xl" />
        </button>
      </div>
    </div>
  );
};