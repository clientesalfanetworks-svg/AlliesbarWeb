import React from "react";
import { FaArrowLeft, FaCheck } from "react-icons/fa";
import type { Step } from "@/hooks/point-sale/usePointSaleSteps";

interface PointSaleFooterProps {
  currentStep: Step;
  isEditMode: boolean;
  isLoading: boolean;
  canProceed: boolean;
  onBack: () => void;
  onSubmit: () => void;
}

export const PointSaleFooter: React.FC<PointSaleFooterProps> = ({
  currentStep,
  isEditMode,
  isLoading,
  canProceed,
  onBack,
  onSubmit,
}) => {
  const isStationStep = !isEditMode && currentStep === "station";
  const isReviewStep = currentStep === "review";
  const isDetailsStep = currentStep === "details";

  return (
    <div className="px-4 sm:px-8 py-6 border-t bg-white flex flex-col sm:flex-row justify-between gap-4">
      {/* Back/Cancel button */}
      <button
        onClick={onBack}
        className="w-full sm:w-auto px-8 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-semibold text-gray-700 transition-all flex items-center justify-center gap-2"
      >
        <FaArrowLeft className="text-sm" />
        {isStationStep || (isEditMode && isDetailsStep) ? "Cancel" : "Back"}
      </button>

      {/* Submit button (only in details or review) */}
      {(isDetailsStep || isReviewStep) && (
        <button
          onClick={onSubmit}
          disabled={isLoading || !canProceed}
          className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-navy-700 to-navy-800 text-white rounded-xl hover:from-navy-800 hover:to-navy-900 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <FaCheck className="text-sm" />
          {isLoading ? "Saving..." : isEditMode ? "Update Sale" : "Complete Sale"}
        </button>
      )}
    </div>
  );
};