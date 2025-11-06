import React from "react";
import { FaBox, FaCocktail } from "react-icons/fa";
import { PaymentMethodLabels, type PointSaleCocktailDto } from "@/core/models/point-sale";
import type { Inventory } from "@/core/models/inventory";
import type { Cocktail } from "@/core/models/cocktail";
import type { Station } from "@/core/models/station";

interface ReviewStepProps {
  clientName: string;
  paymentMethod: string;
  isTax: boolean;
  selectedStationId: number | null;
  selectedBottles: number[];
  selectedCocktails: PointSaleCocktailDto[];
  stations: Station[];
  inventories: Inventory[];
  cocktails: Cocktail[];
}

export const ReviewStep: React.FC<ReviewStepProps> = ({
  clientName,
  paymentMethod,
  isTax,
  selectedStationId,
  selectedBottles,
  selectedCocktails,
  stations,
  inventories,
  cocktails,
}) => {
  const uniqueSelectedBottles = Array.from(new Set(selectedBottles));

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h4 className="text-3xl font-bold text-gray-900 mb-2">Review Your Sale</h4>
        <p className="text-gray-600">Verify all information before completing</p>
      </div>

      <div className="space-y-4">
        {/* Sale Summary */}
        <div className="bg-gradient-to-r from-navy-600 to-navy-700 text-white rounded-2xl p-6 shadow-lg">
          <div className="font-bold text-xl mb-4">Sale Summary</div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-white/70 text-sm mb-1">Client</div>
              <div className="font-semibold text-lg">{clientName}</div>
            </div>
            <div>
              <div className="text-white/70 text-sm mb-1">Payment</div>
              <div className="font-semibold text-lg">{PaymentMethodLabels[paymentMethod as keyof typeof PaymentMethodLabels]}</div>
            </div>
            <div>
              <div className="text-white/70 text-sm mb-1">Tax</div>
              <div className="font-semibold text-lg">{isTax ? "Included" : "Not included"}</div>
            </div>
            <div>
              <div className="text-white/70 text-sm mb-1">Station</div>
              <div className="font-semibold text-lg">
                {stations.find((s) => s.id === selectedStationId)?.type || "N/A"}
              </div>
            </div>
          </div>
        </div>

        {/* Bottles */}
        {uniqueSelectedBottles.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <FaBox className="text-navy-700 text-xl" />
              <div className="font-bold text-xl text-gray-900">Bottles ({uniqueSelectedBottles.length})</div>
            </div>
            <div className="space-y-2">
              {uniqueSelectedBottles.map((id) => {
                const inv = inventories.find((i) => i.id === id);
                return (
                  <div key={id} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="font-medium text-gray-900">{inv?.bottle?.name || `Bottle #${id}`}</span>
                    <span className="text-gray-600">{inv?.lastUseML}ml remaining</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cocktails */}
        {selectedCocktails.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <FaCocktail className="text-amber-600 text-xl" />
              <div className="font-bold text-xl text-gray-900">Cocktails ({selectedCocktails.length})</div>
            </div>
            <div className="space-y-2">
              {selectedCocktails.map((c) => {
                const cocktail = cocktails.find((ct) => ct.id === c.id_cocktail);
                return (
                  <div key={c.id_cocktail} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="font-medium text-gray-900">{cocktail?.name || `Cocktail #${c.id_cocktail}`}</span>
                    <span className="text-gray-600">Quantity: {c.quantity}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};