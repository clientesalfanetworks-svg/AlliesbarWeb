import React from "react";
import { FaBox, FaCocktail, FaClipboardList } from "react-icons/fa";
import type { Step } from "@/hooks/point-sale/usePointSaleSteps";

interface PointSaleNavigationProps {
  currentStep: Step;
  isEditMode: boolean;
  hasBottles: boolean;
  hasCocktails: boolean;
  onGoToInventory: () => void;
  onGoToCocktails: () => void;
  onGoToDetails: () => void;
  stationSelected: boolean;
}

export const PointSaleNavigation: React.FC<PointSaleNavigationProps> = ({
  currentStep,
  isEditMode,
  hasBottles,
  hasCocktails,
  onGoToInventory,
  onGoToCocktails,
  onGoToDetails,
  stationSelected,
}) => {
  // No mostrar tabs en el step de station (solo en create mode)
  if (!isEditMode && currentStep === "station") {
    return null;
  }

  // No mostrar tabs en review
  if (currentStep === "review") {
    return null;
  }

  const tabs = [
    {
      id: "inventory",
      label: "Bottles",
      icon: FaBox,
      active: currentStep === "inventory",
      onClick: onGoToInventory,
      badge: hasBottles,
      disabled: !stationSelected && !isEditMode,
    },
    {
      id: "cocktails",
      label: "Cocktails",
      icon: FaCocktail,
      active: currentStep === "cocktails",
      onClick: onGoToCocktails,
      badge: hasCocktails,
      disabled: !stationSelected && !isEditMode,
    },
    {
      id: "details",
      label: "Details",
      icon: FaClipboardList,
      active: currentStep === "details",
      onClick: onGoToDetails,
      badge: false,
      disabled: false,
    },
  ];

  return (
    <div className="bg-white border-b border-gray-200 px-4 sm:px-8">
      <div className="flex gap-2 sm:gap-4 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={tab.onClick}
              disabled={tab.disabled}
              className={`
                relative flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 
                border-b-4 transition-all duration-200 whitespace-nowrap
                ${
                  tab.active
                    ? "border-navy-700 text-navy-700 bg-navy-50"
                    : tab.disabled
                    ? "border-transparent text-gray-400 cursor-not-allowed"
                    : "border-transparent text-gray-600 hover:text-navy-700 hover:bg-gray-50"
                }
              `}
            >
              <Icon className={`text-lg sm:text-xl ${tab.active ? "text-navy-700" : ""}`} />
              <span className="font-semibold text-sm sm:text-base">{tab.label}</span>
              
              {/* Badge indicator */}
              {tab.badge && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};