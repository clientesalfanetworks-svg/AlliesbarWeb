import React from "react";
import { FaShoppingCart, FaEdit } from "react-icons/fa";
import { PaymentMethodLabels, type PointSaleCocktailDto, type PointSale } from "@/core/models/point-sale";
import type { Station } from "@/core/models/station";
import type { Inventory } from "@/core/models/inventory";
import type { Cocktail } from "@/core/models/cocktail";

interface PointSaleSidebarProps {
  selectedStationId: number | null;
  selectedBottles: number[];
  selectedCocktails: PointSaleCocktailDto[];
  clientName: string;
  paymentMethod: string;
  isTax: boolean;
  isEditMode: boolean;
  stations: Station[];
  inventories: Inventory[];
  cocktails: Cocktail[];
  editData?: PointSale | null;
}

export const PointSaleSidebar: React.FC<PointSaleSidebarProps> = ({
  selectedStationId,
  selectedBottles,
  selectedCocktails,
  clientName,
  paymentMethod,
  isTax,
  isEditMode,
  stations,
  inventories,
  cocktails,
  editData,
}) => {
  const uniqueSelectedBottles = Array.from(new Set(selectedBottles));

  return (
    <div className="w-full lg:w-80 bg-gradient-to-b from-navy-700 to-navy-900 text-white p-4 sm:p-6 overflow-y-auto mb-4 lg:mb-0 rounded-xl lg:rounded-none">
      <div className="flex items-center gap-3 mb-6">
        <FaShoppingCart className="text-2xl text-amber-300" />
        <h3 className="text-xl font-bold">Sale Summary</h3>
      </div>

      <div className="space-y-4">
        {/* Station */}
        {selectedStationId && (
          <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
            <div className="text-xs text-white/70 mb-1">Station</div>
            <div className="font-semibold">{stations.find((s) => s.id === selectedStationId)?.type}</div>
          </div>
        )}

        {/* Bottles */}
        {uniqueSelectedBottles.length > 0 && (
          <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-white/70">Bottles</div>
              <div className="bg-amber-500 text-xs px-2 py-0.5 rounded-full font-bold">
                {uniqueSelectedBottles.length}
              </div>
            </div>
            <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
              {uniqueSelectedBottles.slice(0, 3).map((id) => {
                const inv =
                  inventories.find((i) => i.id === id) ||
                  editData?.DetailtPointSaleInventory?.find((i) => i.id_inventory === id)?.inventory;
                return (
                  <div key={id} className="text-white/90 truncate">
                    • {inv?.bottle?.name || `Bottle #${id}`}
                  </div>
                );
              })}
              {uniqueSelectedBottles.length > 3 && (
                <div className="text-white/70 text-xs">+{uniqueSelectedBottles.length - 3} more</div>
              )}
            </div>
          </div>
        )}

        {/* Cocktails */}
        {selectedCocktails.length > 0 && (
          <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-white/70">Cocktails</div>
              <div className="bg-amber-500 text-xs px-2 py-0.5 rounded-full font-bold">
                {selectedCocktails.reduce((sum, c) => sum + (c.quantity ?? 0), 0)}
              </div>
            </div>
            <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
              {selectedCocktails.slice(0, 3).map((c) => {
                const cocktail =
                  cocktails.find((ct) => ct.id === c.id_cocktail) ||
                  editData?.DetailtPointSaleCocktail?.find((ct) => ct.id_cocktail === c.id_cocktail)?.cocktailMenu;
                return (
                  <div key={c.id_cocktail} className="text-white/90 flex justify-between">
                    <span className="truncate">• {cocktail?.name || `Cocktail #${c.id_cocktail}`}</span>
                    <span className="ml-2">x{c.quantity}</span>
                  </div>
                );
              })}
              {selectedCocktails.length > 3 && (
                <div className="text-white/70 text-xs">+{selectedCocktails.length - 3} more</div>
              )}
            </div>
          </div>
        )}

        {/* Client Info */}
        {clientName && (
          <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
            <div className="text-xs text-white/70 mb-1">Client</div>
            <div className="font-semibold">{clientName}</div>
            <div className="text-xs text-white/70 mt-1">
              {PaymentMethodLabels[paymentMethod as keyof typeof PaymentMethodLabels]} • {isTax ? "With Tax" : "No Tax"}
            </div>
          </div>
        )}

        {/* Edit Mode Indicator */}
        {isEditMode && (
          <div className="bg-amber-500/20 border border-amber-500/50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-amber-300">
              <FaEdit className="text-lg" />
              <span className="text-sm font-semibold">Edit Mode</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};